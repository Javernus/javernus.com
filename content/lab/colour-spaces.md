+++
title = "Colour"
description = "What really is colour?"
weight = 2

[extra]
glyph = "RGB"
styles = ["css/colour-spaces.css"]
scripts = ["js/colour-spaces/spectrum.js", "js/colour-spaces/cones.js", "js/math.js"]
+++

In this lab, I want to explore colour. We will cover various grounds, from the functioning of our eyes and what light _is_ and _is not_, CIE 1931, to colour spaces and OKLab. Let us paint a picture of colour.

## Light and the Eye

What we call light is a specific subset of electromagnetic radiation that is visible to our eyes. Electromagnetic radiation is classified based on its wavelength, and for visible light, the wavelength is approximately 400 to 700 nanometres. At the low end (400nm) lives violet light, with ultraviolet light at lower wavelengths. At the high end (700nm) lives red light, with infrared surpassing it.

<figure class="colour-figure">
<!-- ai -->
<svg id="spectrum-figure" viewBox="0 0 360 130" role="img" aria-label="A wave whose wavelength follows the slider, above the electromagnetic spectrum from gamma rays to radio waves."></svg>
<div class="colour-sliders">
<!-- ai -->
<label for="spectrum-wavelength">Wavelength, <var>λ</var></label>
<input id="spectrum-wavelength" type="range" min="0" max="1000" value="470">
<output id="spectrum-wavelength-output" for="spectrum-wavelength"></output>
</div>
<p class="colour-readout">The wave is not to scale.</p>
</figure>

Our eyes are able to process these different wavelengths of light into a colourful image. It does so with three types of _cone cells_, namely S, M and L for short, medium and long wavelength light. The visualisation below shows which part of the light spectrum each cone picks up.

<figure class="colour-figure cones">
<!-- ai -->
<svg id="cones-figure" viewBox="0 0 360 140" role="img" aria-label="The sensitivity curves of the L, M and S cones above the visible spectrum, as seen with the selected cones."></svg>
<form class="colour-choice" id="cones-choice">
<!-- ai -->
<label><input type="checkbox" name="cone" value="long" checked>L cones</label>
<!-- ai -->
<label><input type="checkbox" name="cone" value="medium" checked>M cones</label>
<!-- ai -->
<label><input type="checkbox" name="cone" value="short" checked>S cones</label>
</form>
<p class="colour-readout" id="cones-condition" aria-live="polite"></p>
</figure>

As a side-note, some people do not have all three of the cone types. This means that some people are unable to differentiate certain colours from each other. You can deselect each of the cones to see what happens to the visible light spectrum.

## A Reference Frame for Colour

You've reached the end of this lab---for now! I will continue writing this lab in the coming weeks when I have time. Here's a non-binding preview of what I will still cover:

- CIE 1931 and CIE XYZ (the reference frame)
- Colour spaces (sRGB, P3, Rec.2020)
- Transfer functions, gamma, and _why most colour blending is wrong_
- Perceptual colour spaces (CIELAB, OKLab)
- Perhaps some colour demos
