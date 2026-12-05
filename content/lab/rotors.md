+++
title = "Rotors"
description = "Spin a teapot around any axis you like, with a rotor from geometric algebra."
weight = 2

[extra]
styles = ["css/rotors.css"]
scripts = ["js/rotors/main.js"]
+++

A rotor rotates things in a plane. You can picture that plane by the vector perpendicular to it, drawn here as a line poking out of the teapot. Because you can pick *any* plane (or vector), you can rotate in any direction without running into gimbal lock.

<figure class="rotor-demo">
  <canvas class="rotor-canvas figure" id="rotor-canvas" role="img" aria-label="A teapot rotating around the chosen vector, which is drawn as a line"></canvas>
  <p class="rotor-fallback" id="rotor-fallback" hidden></p>
  <noscript><p>This demo needs JavaScript.</p></noscript>
  <div class="rotor-controls" id="rotor-controls">
    <label for="rotor-vector">Rotate around</label>
    <input id="rotor-vector" type="text" value="[1, 0, 0]" spellcheck="false" autocomplete="off" aria-describedby="rotor-hint">
    <button class="button small" id="rotor-toggle" type="button">Start automatic rotation</button>
    <p class="rotor-hint muted" id="rotor-hint" aria-live="polite">Three numbers: x points right, y up and z towards you.</p>
  </div>
</figure>

For a unit bivector *B* describing the plane and an angle *θ*, the rotor is

<math display="block"><mi>R</mi><mo>=</mo><mi>cos</mi><mo>&#x2061;</mo><mfrac><mi>θ</mi><mn>2</mn></mfrac><mo>−</mo><mi>B</mi><mi>sin</mi><mo>&#x2061;</mo><mfrac><mi>θ</mi><mn>2</mn></mfrac></math>

and it rotates a vector *v* by sandwiching it between itself and its reverse <math><mover accent="true"><mi>R</mi><mo>&#x2DC;</mo></mover></math>, which flips the sign of the bivector part:

<math display="block"><msup><mi>v</mi><mo>′</mo></msup><mo>=</mo><mi>R</mi><mi>v</mi><mover accent="true"><mi>R</mi><mo>&#x2DC;</mo></mover></math>

The angle is halved because *v* gets multiplied by the rotor twice. The demo applies this sandwich to the three basis vectors to build the matrix that turns the teapot.
