class CosmoSoundEngine {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      // @ts-ignore
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    // Resume context if suspended (safari/chrome browser safety autoplay blocks)
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Extremely sweet rising robot arpeggio (giggle chirp)
  playHappy() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Very fast, high-pitched bubble notes
    const freqs = [880, 1174.66, 1396.91, 1760.00, 2093.00]; // A5, D6, F6, A6, C7
    freqs.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      // Triangle wave gives it a sweet retro chiptune character
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.04);
      
      gain.gain.setValueAtTime(0.03, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.12);
      
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.18);
    });
  }

  // Cute high-pitch surprised double-chirp ("peep-wip!")
  playSurprised() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Chirp 1 (downward peek)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1500, now);
    osc1.frequency.exponentialRampToValueAtTime(900, now + 0.06);
    gain1.gain.setValueAtTime(0.03, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.09);

    // Chirp 2 (upward sweep, delayed slightly)
    const delay = 0.07;
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1000, now + delay);
    osc2.frequency.exponentialRampToValueAtTime(1800, now + delay + 0.1);
    gain2.gain.setValueAtTime(0.02, now + delay);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.12);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + delay);
    osc2.stop(now + delay + 0.14);
  }

  // Sweet morning chime (gentle two-tone elevator bell)
  playWakeUp() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1046.50, now); // High C6
    gain1.gain.setValueAtTime(0.03, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.45);

    const delay = 0.12;
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1318.51, now + delay); // High E6
    gain2.gain.setValueAtTime(0.03, now + delay);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.45);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + delay);
    osc2.stop(now + delay + 0.5);
  }

  // Bubbly laser spin whirr
  playSpin() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.linearRampToValueAtTime(1900, now + 0.1);
    osc.frequency.linearRampToValueAtTime(1100, now + 0.25);
    
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.3);
  }

  // Tiny cute blip (digital pulse)
  playThinking() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1760.00, now); // A6 (very high and tiny)
    
    gain.gain.setValueAtTime(0.015, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const mascotSounds = new CosmoSoundEngine();
