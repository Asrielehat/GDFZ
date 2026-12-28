import * as T from 'three';
import {student} from './avatar-v33.js';

const {atan2, hypot} = Math;

function angleDelta(from, to){
  return atan2(Math.sin(to - from), Math.cos(to - from));
}

export function createPeers(scene){
  const people = new Map();
  const scratch = new T.Vector3();
  function make(id, profile, pose){
    const avatar = student(profile);
    scene.add(avatar.body);
    const person = {id, profile, avatar, pose:{...pose}, target:{...pose}, moving:pose.m || 0};
    people.set(id, person);
    place(person);
    return person;
  }
  function place(person){
    const {pose, avatar} = person;
    avatar.body.position.set(pose.x, pose.z + .006, -pose.y);
    avatar.body.rotation.y = -pose.r;
  }
  return {
    show(on){for(const p of people.values())p.avatar.body.visible=on},
    size: () => people.size,
    occupied(x,y){
      for(const {target} of people.values())if(target.sit&&Math.hypot(x-target.x,y-target.y)<.46)return true;
      return false
    },
    heads(){
      return [...people.values()].map(person => ({id: person.id, x: person.pose.x, y: person.pose.y, z: person.pose.z}));
    },
    welcome(list){
      for(const peer of list) make(peer.id, peer.profile, peer.pose);
    },
    join(peer){
      if(!people.has(peer.id)) make(peer.id, peer.profile, peer.pose);
    },
    pose(data){
      const person = people.get(data.id);
      if(!person) return;
      person.target = data;
      person.moving = data.m || 0;
    },
    look(data){
      const person = people.get(data.id);
      if(!person) return;
      const heading = person.avatar.body.rotation.y;
      person.avatar.dispose();
      person.profile = data.profile;
      person.avatar = student(data.profile);
      person.avatar.body.rotation.y = heading;
      scene.add(person.avatar.body);
      place(person);
    },
    leave(id){
      const person = people.get(id);
      if(!person) return;
      person.avatar.dispose();
      people.delete(id);
    },
    clear(){
      for(const id of [...people.keys()]) this.leave(id);
    },
    tick(dt){
      for(const person of people.values()){
        const {pose, target} = person;
        const k = 1 - Math.exp(-dt * 12);
        pose.x += (target.x - pose.x) * k;
        pose.y += (target.y - pose.y) * k;
        pose.z += (target.z - pose.z) * k;
        pose.r += angleDelta(pose.r, target.r) * k;
        place(person);
        person.avatar.pose(person.moving, dt, !!target.a, target.v || 0, target.l || 0,target.sit);
      }
    },
    tags(camera, width, height, origin){
      const list = [];
      for(const person of people.values()){
        scratch.set(person.pose.x, person.pose.z + (person.target.sit?1.81:2.12), -person.pose.y).project(camera);
        const near = hypot(person.pose.x - origin.x, person.pose.y - origin.y, person.pose.z - origin.z) < 18;
        const visible = near && scratch.z > -1 && scratch.z < 1 && scratch.x > -1.05 && scratch.x < 1.05 && scratch.y > -1.05 && scratch.y < 1.05;
        list.push({
          id: person.id,
          name: person.profile.name,admin: person.profile.admin===true,title:person.profile.title,
          x: (scratch.x * .5 + .5) * width,
          y: (-scratch.y * .5 + .5) * height,
          visible
        });
      }
      return list;
    }
  };
}