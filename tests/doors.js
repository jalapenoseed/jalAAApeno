(async () => {
 const g = __game.game, b = g.boathouse, door = b.door, {x,y,z} = door.at;
 const solid = g.solids.list.find(q => q.x === x && q.y === y && q.z === z && q.h === 1);
 const t = g.things.find(q => q.at === door.at);
 function check(cond, why) {if (!cond) throw Error(why)}
 check(!!solid && !!t && b.id === 'boat', 'Missing door or collider');
 g.stepNow = 3;
 g.bag.key = 1;
 g.save(true);
 const locked = g.load('save');
 check(locked.doors.find(q=>q.id === b.id).locked === 'key', 'Original lock lost');
 g.use(t);
 check(!g.has('key') && door.open && !door.locked && solid.off, 'Key did not open door');
 g.save(true);
 const opened = g.load('save');
 g.use(t);
 g.save(true);
 const closed = g.load('save');
 const oldLocked = { ...locked }, oldOpened = { ...opened };
 delete oldLocked.doors; delete oldOpened.doors;
 let sounds = 0;
 g.ears.play = () => { sounds++ };
 async function restore(save, lock, open, scenario) {
  door.restore({locked:'key', open:false});
  if(save.doors) save.doors.reverse();
  await g.begin(save, {quiet:true});
  check(door.locked === lock && door.open === open && !!solid.off === open, 'Door state ' + scenario);
 }
 await restore(opened, null, true, 'open');
 await restore(closed, null, false, 'unlocked closed');
 await restore(locked, 'key', false, 'locked');
 await restore(oldLocked, 'key', false, 'legacy locked');
 await restore(oldOpened, null, true, 'legacy unlocked');
 check(!g.has('key') && !sounds, 'Extra key or door audio');
 return true;
})()
