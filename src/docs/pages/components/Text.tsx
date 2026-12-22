import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Text } from "../../../../packages/core/src/components/Text";
import { Stack } from "../../../../packages/core/src/components/Stack";

const props: PropRow[] = [
  ["as", "\"p\" | \"span\" | \"div\" | \"h1\" | \"h2\" | \"h3\" | \"h4\" | \"h5\" | \"h6\" | \"label\" | \"strong\" | \"em\"", "\"p\"", "Rendered element. Any other value reads as \"p\". Headings take their scale size and bold display face unless size or weight is set."],
  ["size", "\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\" | \"2xl\" | \"inherit\"", "\"md\"", "Font size token; \"inherit\" keeps the size and line height of the surrounding text. A heading with no valid size takes its scale size (h1 2xl down to h6 xs). Any other value on a non-heading reads as \"md\"."],
  ["weight", "\"regular\" | \"medium\" | \"semibold\" | \"inherit\"", "\"regular\"", "Font weight; \"inherit\" keeps the surrounding weight. A heading with no valid weight is bold. Any other value on a non-heading reads as \"regular\"."],
  ["color", "\"default\" | \"muted\" | \"primary\" | \"danger\" | \"success\" | \"warning\"", "\"default\"", "Text color token. Primary, danger, success and warning use the --ds-*-text tokens. Any other value reads as \"default\"."],
  ["truncate", "boolean", "false", "Single line with ellipsis. Only boolean `true` counts."],
  ["lines", "number", "-", "Wraps up to this many lines, then ends the last one with an ellipsis. Fractions round down; below 1 or non-finite does not clamp, and `truncate` wins when both are given."],
  ["mono", "boolean", "false", "Monospace font. Only boolean `true` counts."],
  ["class", "string", "-", "Extra class names."],
];

export default function TextPage() {
  return (
    <PageShell title="Text" section="Components" description="Applies typography tokens for size, weight and color to any text element.">
      <Example layout="column" align="stretch" code={`<Text size="lg" weight="semibold">Heading text</Text>
<Text color="muted">Supporting copy.</Text>`}>
        <Text size="lg" weight="semibold">Heading text</Text>
        <Text color="muted">Supporting copy.</Text>
      </Example>

      <Section title="Usage">
        <Code code={`import { Text } from "@neaguio/design-system";

<Text size="sm" color="muted">Last updated today</Text>`} />
      </Section>

      <Section title="Sizes" description="Six size tokens from xs to 2xl.">
        <Example layout="column" align="stretch" code={`<Text size="xs">Extra small</Text>
<Text size="sm">Small</Text>
<Text size="md">Medium</Text>
<Text size="lg">Large</Text>
<Text size="xl">Extra large</Text>
<Text size="2xl">Double extra large</Text>`}>
          <Stack gap={1}>
            <Text size="xs">Extra small</Text><Text size="sm">Small</Text><Text size="md">Medium</Text><Text size="lg">Large</Text><Text size="xl">Extra large</Text><Text size="2xl">Double extra large</Text>
          </Stack>
        </Example>
      </Section>

      <Section title="Headings" description="A heading with no size or weight takes its scale size (h1 2xl down to h6 xs) and a bold display face; set size or weight explicitly to override either.">
        <Example layout="column" align="stretch" code={`<Text as="h1">Page title</Text>
<Text as="h2">Section</Text>
<Text as="h3">Subsection</Text>
<Text as="h4">Detail</Text>
<Text as="h5">Small detail</Text>
<Text as="h6">Fine print</Text>
<Text as="h2" size="lg" weight="semibold">Overridden h2</Text>`}>
          <Stack gap={1}>
            <Text as="h1">Page title</Text>
            <Text as="h2">Section</Text>
            <Text as="h3">Subsection</Text>
            <Text as="h4">Detail</Text>
            <Text as="h5">Small detail</Text>
            <Text as="h6">Fine print</Text>
            <Text as="h2" size="lg" weight="semibold">Overridden h2</Text>
          </Stack>
        </Example>
      </Section>

      <Section title="Colors" description="Color tokens keep text readable in light and dark themes.">
        <Example code={`<Text as="span">Default</Text>
<Text as="span" color="muted">Muted</Text>
<Text as="span" color="primary">Primary</Text>
<Text as="span" color="danger">Danger</Text>
<Text as="span" color="success">Success</Text>
<Text as="span" color="warning">Warning</Text>`}>
          <Text as="span">Default</Text><Text as="span" color="muted">Muted</Text><Text as="span" color="primary">Primary</Text><Text as="span" color="danger">Danger</Text><Text as="span" color="success">Success</Text><Text as="span" color="warning">Warning</Text>
        </Example>
      </Section>

      <Section title="Inherit the surrounding size" description={<><code>size="inherit"</code> and <code>weight="inherit"</code> color a word inside a title or label without resizing it.</>}>
        <Example code={`<Text as="h3" size="lg" weight="semibold">
  Deploy <Text as="span" size="inherit" weight="inherit" color="muted">· 3 min ago</Text>
</Text>`}>
          <Text as="h3" size="lg" weight="semibold">Deploy <Text as="span" size="inherit" weight="inherit" color="muted">· 3 min ago</Text></Text>
        </Example>
      </Section>

      <Section title="Truncate and mono" description="Cut long text to one line, or switch to a monospace font.">
        <Example layout="column" code={`<div style={{ width: "220px" }}>
  <Text truncate title="This long sentence is cut off with an ellipsis.">This long sentence is cut off with an ellipsis.</Text>
</div>
<Text mono size="sm">const x = 1;</Text>`}>
          <div style={{ width: "220px" }}><Text truncate title="This long sentence is cut off with an ellipsis.">This long sentence is cut off with an ellipsis.</Text></div>
          <Text mono size="sm">const x = 1;</Text>
        </Example>
      </Section>

      <Section title="Several lines" description={<><code>lines</code> lets text wrap, up to that many lines, and ends the last one with an ellipsis: a two-line title or description in a card or list.</>}>
        <Example layout="column" code={`<div style={{ width: "260px" }}>
  <Text lines={2}>A longer description that wraps onto a second line and is cut off with an ellipsis after it.</Text>
</div>`}>
          <div style={{ width: "260px" }}><Text lines={2}>A longer description that wraps onto a second line and is cut off with an ellipsis after it.</Text></div>
        </Example>
      </Section>

      <Section title="Long words" description="A long unbreakable word breaks inside a narrow container, and a truncated span ellipsizes instead of painting past its parent.">
        <Example layout="column" code={`<div style={{ width: "200px" }}>
  <Text>SupercalifragilisticexpialidociousInternationalization2026</Text>
  <Text as="span" truncate title="This is a very long message body that should ellipsize inside its parent.">This is a very long message body that should ellipsize inside its parent.</Text>
</div>`}>
          <div style={{ width: "200px" }}>
            <Text>SupercalifragilisticexpialidociousInternationalization2026</Text>
            <Text as="span" truncate title="This is a very long message body that should ellipsize inside its parent.">This is a very long message body that should ellipsize inside its parent.</Text>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Pick the element for meaning (<code>as="h3"</code>); let a heading take its scale size, or set size separately.</>]}
          dont={["Convey meaning by color alone."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Use heading elements for headings; size does not change semantics.</li>
          <li>Muted and colored variants should keep sufficient contrast with the background.</li>
          <li>Truncated text should expose its full value elsewhere, for example a <code>title</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
