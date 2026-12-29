// Synthetic evidence for checker tests. Each call returns an independent record.
export function fixtureBoard() {
  return {
    title:'Last Ferry Home',
    medium:'Side-on cut paper diorama',
    style:'Ivory silhouettes over slate water with one red navigation light.',
    scale:'A dinghy is 32 pixels long at a viewport width of 360 pixels.',
    master:{
      moment:'A pilot swings the ferry past a closing tide gate.',
      detail:'The raised gate drops a torn shadow across the wheelhouse.',
      small:'Check the gap between hull and post at phone width.',
      prompt:'Frame the entire crossing with the ferry entering from the left.'
    },
    omissions:{},
    assets:[
      {
        id:'tidal-lock', name:'Lock gate', areas:['spaces','parts','materials'],
        role:'Block the return channel at high tide.', states:'Raised, falling, closed.',
        source:'Original cutouts in gate.svg', owner:'Scenery artist', dependsOn:[],
        prompt:'Lay out the two rails, gate and pivot on a sheet of torn grey paper.',
        test:'Cross the sill before and after the final notch.',
        status:'verified', observed:'The gate stopped the hull only after the final notch.'
      },
      {
        id:'pilot-boat', name:'Pilot ferry', areas:['subjects','motion'],
        role:'Carry the player past the sill.', states:'Docked, turning, reversing.',
        source:'Layered drawing in hull.svg', owner:'Vehicle animator', dependsOn:['tidal-lock'],
        prompt:'Draw the flat-bottomed ferry turning in the open lock in three poses.',
        test:'Reverse at the post and watch the stern.',
        status:'verified', observed:'The rudder moved before the stern changed direction.'
      },
      {
        id:'tide-pulse', name:'Departure warning', areas:['interface','effects'],
        role:'Count down to a closed crossing.', states:'Three rings, one ring, dark.',
        source:'Distance field in warning.frag', owner:'Interaction designer', dependsOn:['pilot-boat','tidal-lock'],
        prompt:'Center three broken rings on the ferry lamp with clear gaps between them.',
        test:'Read the countdown over spray at phone width.',
        status:'verified', observed:'One ring stayed visible against the spray for the last second.'
      }
    ],
    review:{
      kind:'original', target:'Original cut-paper study of the ferry and tide gate, frame 3.', limitation:'',
      take:'Pier replay at the second falling tide.',
      comparison:'The warning merged with the white edge of the wake.',
      correction:'Moved the lamp above the roof line.',
      retest:'The replay showed all three rings against open water.'
    }
  }
}

export function audioBoard() {
  return {
    title:'Echo Crossing',
    medium:'Headphones and one physical button with the screen off.',
    style:'Dry wooden taps spaced between long filtered echoes.',
    scale:'One beat per second and one crossing every eight beats.',
    master:{
      moment:'The tap returns from the nearer wall.',
      detail:'Two low taps mean wait for the next opening.',
      small:'Listen in mono at low volume.',
      prompt:'Score an eight-beat crossing with one short echo before the safe beat.'
    },
    omissions:{
      subjects:'The player acts directly with a switch, with no avatar.',
      spaces:'Elapsed time defines the route without a visible scene.',
      parts:'The route uses a continuous timer with no assembled props.',
      motion:'Phase changes are audible while the screen stays off.',
      materials:'The instrument uses generated pulses with no surface rendering.',
      interface:'The physical switch replaces all onscreen controls.',
      effects:'The closing cue uses silence with no graphic overlay.'
    },
    assets:[{
      id:'return-echo', name:'Wall return', areas:['spatial-audio'],
      role:'Mark the safe time to cross.', states:'Far echo, near echo, silence.',
      source:'Two delay lines in echo.js', owner:'Sound designer', dependsOn:[],
      prompt:'Place the shortened tap after the sixth beat and leave the eighth beat silent.',
      test:'Cross twice in mono using the short echo.',
      status:'verified', observed:'Both presses landed inside the window with the display off.'
    }],
    review:{
      kind:'nonvisual', target:'Eight-beat dry tap and echo timing study, cue 2.', limitation:'',
      take:'Two recorded eight-beat cycles.',
      comparison:'The distant echo masked the next tap.',
      correction:'Shortened the decay to half a beat.',
      retest:'All taps remained distinct on the mono speaker.'
    }
  }
}
