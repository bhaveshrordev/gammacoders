# Design system

Use the night navy background `#080D19`, secondary background `#101827`, surface `#151E30`, violet `#7964F2`, teal `#37E5C2`, text `#F8FAFC`, muted text `#A1A9BD` and border `#253047`. Use the lighter violet text and control-border tokens where contrast matters. Space Grotesk handles headings, Inter handles reading and controls, and JetBrains Mono handles technical details. The Latin font subsets are local and their SIL Open Font License notices ship alongside them.

The logo uses a stylized gamma and code brackets. Use `symbol.svg` for the favicon and `wordmark-dark.svg` or `wordmark-light.svg` for the relevant background. The social image source is `social.svg` and the published OG image is `social.png`.

Use the shared wrap, card, diagram, button, tag, form and section components. Use one primary action per region, visible focus and readable labels. The grid transitions from a two-column homepage hero to a stacked layout, with single-column forms and card groups on small screens.

Motion is limited to the architecture signal paths, interface state changes and simulator steps. Use the reduced-motion preference, pause offscreen animation and avoid motion as the only way to understand state. Network diagrams use text labels and accessible controls.
