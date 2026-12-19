+++
title = "Rotors"
description = "Rotation in computer graphics, without fourth dimensions or gimbal lock."
weight = 2

[extra]
glyph = "->"
styles = ["css/rotors.css"]
scripts = ["js/rotors/main.js", "js/math.js", "js/rotors/bivector.js", "js/rotors/plane.js", "js/rotors/quarter.js", "js/rotors/mix.js", "js/rotors/sandwich.js", "js/rotors/gimbal.js"]
+++

A rotor is a mathematical concept in geometric algebra. It allows us to rotate any object by defining a plane and rotating everything based on it. If you then imagine the vector perpendicular to this plane, everything will rotate around it.

The beauty of rotors is that you can never experience gimbal lock. Gimbal lock occurs when two of the axes of rotation (specifically roll and yaw) lock into the same direction when the pitch rotation is at (negative) ninety degrees. With a rotor, you only have a single plane, so no overlap can occur.

<figure class="rotor-demo">
  <canvas class="rotor-canvas figure" id="rotor-canvas" role="img" aria-label="The Utah teapot being rotated around a vector"></canvas>
  <p class="rotor-fallback" id="rotor-fallback" hidden></p>
  <noscript><p>This demo needs JavaScript.</p></noscript>
  <div class="rotor-controls" id="rotor-controls">
    <label for="rotor-vector">Vector to rotate around</label>
    <input id="rotor-vector" type="text" value="[1, 0, 0]" spellcheck="false" autocomplete="off" aria-describedby="rotor-hint">
    <button class="button small" id="rotor-toggle" type="button">Start automatic rotation</button>
    <p class="rotor-hint muted" id="rotor-hint" aria-live="polite">The 3D space assumes the y-axis as vertical axis.</p>
  </div>
</figure>

---

## The mathematics behind rotors

### The Outer Product

Now that we have seen the rotor in action, let us explore how it works.

First of all, what is this plane? In geometric algebra, a plane can be defined using two vectors, forming a bivector. A bivector encodes various things:

- The plane in the world that it forms;
- The size of the parallelogram formed by the vectors;
- The orientation (or rotation) of the plane.

When we form a bivector from two vectors, we use the **outer product**: $a \wedge b$. Drag the vectors $a$ and $b$ in the visualisation below to see the outer product of these vectors.

<figure class="rotor-figure">
<svg id="bivector-figure" viewBox="-170 -130 340 260" role="group" aria-label="An interactive visualisation of the outer product creating a bivector from moveable vectors."></svg>
<p class="rotor-readout" id="bivector-readout" aria-live="polite"></p>
<div class="button-row"><button class="button secondary small" id="bivector-swap" type="button">Swap the positions of a and b</button></div>
</figure>

You will notice that moving $b$ to the opposite side of $a$ will turn around the orientation of the plane. You turned around the bivector like a napkin: $b$ is now at the bottom, but the rotation on the napkin stayed identical. In other words, you've mirrored across $a$, so the rotation is reversed as a side effect.

### Rotating on the Plane

How do we turn this bivector into a rotation? Let us take _unit_[^unit] bivector $B$ and vector $v$ that lies on $B$ and take a look at the **geometric product**.

[^unit]: We use a unit bivector so only a rotation takes place and not a scaling. A unit bivector has an area of $1$.

In short, the geometric product of vector $v$ with bivector $B$ is written as $vB$ and rotates the vector $v$ by $90\degree$ in the direction of $B$. When applied twice, $vBB$ turns into $-v$ (so $BB$ turns into $-1$, which reminds of the imaginary number $i$, where $i^2 = -1$).

<figure class="rotor-figure">
<svg id="quarter-figure" viewBox="-170 -130 340 260" role="group" aria-label="Vector v rotating on bivector B once (vB), twice (vBB) and thrice (vBBB)."></svg>
</figure>

When we want something other than a $90\degree$ angle, we can use our trusty friends $\sin$ and $\cos$ to rotate at any angle we could imagine:

$$v^\prime = v\cos\varphi + vB\sin\varphi$$

<figure class="rotor-figure">
<svg id="mix-figure" viewBox="-170 -140 340 280" role="img" aria-label="A vector rotated by an arbitrary angle using cos and sin."></svg>
<div class="rotor-sliders">
<label for="mix-angle">Angle, <var>φ</var></label>
<input id="mix-angle" type="range" min="0" max="360" value="50">
<output id="mix-angle-output" for="mix-angle">50°</output>
</div>
</figure>

This brings us to the definition of a rotor; when we rewrite $v\cos\varphi + vB\sin\varphi = v(\cos\varphi + B\sin\varphi)$, we have our rotor as $R = \cos\varphi + B\sin\varphi$.

### Rotation outside of the Plane

A problem occurs when we want to rotate a point that does not lie exactly on the rotor's plane. Let us explore with vector $v$ that has the components $v_\parallel$ and $v_\perp$ (in relation to the rotor $R$) so that $v = v_\parallel + v_\perp$.

Our rotor should only rotate the component of vector $v$ that is parallel to it, because the perpendicular vector component should remain intact. However, when we do this by only applying our rotor once, we _do_ affect the perpendicular vector. At $90\degree$, we lose the entire $v_\perp$, and at $180\degree$, we have a $-v_\perp$ component.

<figure class="rotor-figure">
<svg id="plane-figure" class="draggable" viewBox="-170 -130 340 260" tabindex="0" role="img" aria-label="A vector is split into its parallel and perpendicular components w.r.t. bivector B, and the parallel part is rotated."></svg>
<div class="rotor-sliders">
<label for="plane-angle">Angle, <var>φ</var></label>
<input id="plane-angle" type="range" min="0" max="360" value="140">
<output id="plane-angle-output" for="plane-angle">140°</output>
</div>
<form class="rotor-choice" id="plane-sides">
<label><input type="radio" name="sides" value="one" checked>$vR$</label>
<label><input type="radio" name="sides" value="both">$\tilde{R}vR$</label>
</form>
</figure>

To resolve this issue, we introduce the reverse of $R$, which is denoted as $\tilde{R} = \cos\varphi - B\sin\varphi$. This reverses the sign of the bivector part ($B\sin\varphi$), reversing the rotation of the bivector (akin to swapping its vectors). This means $v\tilde{R}$ would rotate $v$ in the opposite direction (so $-\varphi$ instead of $\varphi$).

We then multiply $vR$ with $\tilde{R}$ from the left side, so $\tilde{R}vR$. We do this because the order matters: applying a rotor from the left side reverses its effect on the plane. For $v_\parallel$, $\tilde{R}v$ applies the same rotation as $vR$ again, because the rotor is reversed ($\tilde{R}$ instead of $R$) and placed on the left to reverse it again.

For $v_\perp$, it undoes the effect of $R$, because $v_\perp$ is not on the plane and thus the left-side placement of $\tilde{R}$ does nothing to it, and therefore only the rotor being reversed ($\tilde{R}$ instead of $R$) applies. If you select the $\tilde{R}vR$ option in the visualisation above, you will see that the perpendicular component remains untouched now.

### Twice the Angle

A new problem arises when we apply $\tilde{R}vR$, though: we doubled the angle that we wanted to apply! Luckily, this is simple enough to fix: we divide $\varphi$ by two: $R = \cos\frac{\varphi}{2} + B\sin\frac{\varphi}{2}$.

<figure class="rotor-figure">
<svg id="sandwich-figure" viewBox="-170 -130 340 260" role="img" aria-label="A vector turned by a rotor with half the value of phi"></svg>
<div class="rotor-sliders">
<label for="sandwich-angle">Angle, <var>φ</var></label>
<input id="sandwich-angle" type="range" min="0" max="360" value="120">
<output id="sandwich-angle-output" for="sandwich-angle">120°</output>
</div>
</figure>

## Comparing Rotors to Gimbals

In a gimbal, you have three axes of rotation: roll, pitch and yaw. If the pitch is at $90\degree$, roll and yaw collapse and end up applying identical rotations. This is never a problem for rotors, because they are built from a single plane and its rotation or angle.

<figure class="rotor-figure">
<div class="rotor-pair">
<figure>
<div class="gimbal-stage" id="gimbal-stage" role="img" aria-label="The Utah teapot inside of a gimbal, controllable via sliders."></div>
<figcaption>A gimbal system</figcaption>
</figure>
<figure>
<div class="gimbal-stage draggable" id="gimbal-rotor-stage" tabindex="0" role="img" aria-label="The Utah teapot rotated by a rotor, controllable via dragging."></div>
<figcaption>Rotor (drag to move)</figcaption>
</figure>
</div>
<div class="rotor-sliders">
<label for="gimbal-yaw">Yaw</label>
<input id="gimbal-yaw" type="range" min="-180" max="180" value="30">
<output for="gimbal-yaw">30°</output>
<label for="gimbal-pitch">Pitch</label>
<input id="gimbal-pitch" type="range" min="-90" max="90" value="20">
<output for="gimbal-pitch">20°</output>
<label for="gimbal-roll">Roll</label>
<input id="gimbal-roll" type="range" min="-180" max="180" value="0">
<output for="gimbal-roll">0°</output>
</div>
<div class="button-row"><button class="button secondary small" id="gimbal-lock" type="button">Set pitch to 90°</button></div>
</figure>

When you set the pitch to $90\degree$ in the visualisation above, you will notice that dragging the rotor teapot in most directions even a small amount leads to large jumps in yaw and roll, because the gimbal needs to heavily compensate. For the rotor, these movements remain small and intuitive.
