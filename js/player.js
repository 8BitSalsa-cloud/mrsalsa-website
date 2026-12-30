// Equalizer reacts to actual playback state of each demo, not just decoration.
var portrait = document.getElementById('heroPortrait');
var activeAudio = null;

document.querySelectorAll('audio[data-track]').forEach(function(audio){
  var track = audio.closest('.track');

  audio.addEventListener('play', function(){
    track.classList.add('is-playing');
    // solo behavior: pause any other demo so only this one plays
    document.querySelectorAll('audio[data-track]').forEach(function(other){
      if(other !== audio && !other.paused){ other.pause(); }
    });
    activeAudio = audio;
    var accent = getComputedStyle(track).getPropertyValue('--accent').trim();
    portrait.style.setProperty('--live-accent', accent);
    portrait.classList.add('is-lit');
    if(audio.dataset.morph){
      portrait.dataset.activeMorph = audio.dataset.morph;
    }
  });

  function clearIfActive(){
    track.classList.remove('is-playing');
    if(activeAudio === audio){
      activeAudio = null;
      portrait.classList.remove('is-lit');
      delete portrait.dataset.activeMorph;
    }
  }

  audio.addEventListener('pause', clearIfActive);
  audio.addEventListener('ended', clearIfActive);
});
