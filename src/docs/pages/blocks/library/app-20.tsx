import { Show, createMemo, createSignal } from "solid-js";
import {
  Button, Card, Checkbox, DatePicker, ErrorMessage, Field, Grid, GridItem, InputGroup, InputGroupAddon,
  InputGroupButton, InputGroupInput, InputGroupText, InputOtp, Label, NativeSelect, Note, NumberField,
  Radio, Select, Stack, Switch, Text, Textarea, TextField,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Workshop enrolment", category: "Application", description: "A registration form that validates on submit, using every field's own error and invalid surface: text, number, select, radio, code, coupon, terms and a custom Field control.", height: 2100 };

const WORKSHOPS = [
  { value: "solid", label: "SolidJS components, hands-on" },
  { value: "testing", label: "Testing the UI with Bombadil" },
  { value: "cli", label: "Shipping a CLI with the design system" },
];
const LEVELS = [
  { value: "beginner", label: "Beginner — first project" },
  { value: "working", label: "Working — shipping for a year or two" },
  { value: "senior", label: "Senior — leading a team" },
];

export default function App20() {
  const [attempted, setAttempted] = createSignal(false);
  const [enrolled, setEnrolled] = createSignal(false);
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [startDate, setStartDate] = createSignal<Date | null>(null);
  const [places, setPlaces] = createSignal(1);
  const [workshop, setWorkshop] = createSignal<string | null>(null);
  const [level, setLevel] = createSignal("");
  const [attendance, setAttendance] = createSignal("");
  const [notes, setNotes] = createSignal("");
  const [code, setCode] = createSignal("");
  const [coupon, setCoupon] = createSignal("");
  const [couponAttempted, setCouponAttempted] = createSignal(false);
  const [couponApplied, setCouponApplied] = createSignal(false);
  const [terms, setTerms] = createSignal(false);
  const [reminders, setReminders] = createSignal(true);
  const [referral, setReferral] = createSignal("");
  const [dietary, setDietary] = createSignal("");

  const nameError = () => attempted() && name().trim().length < 2 ? "Enter your full name (at least two characters)." : undefined;
  const emailError = () => attempted() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email().trim()) ? "Enter an email address, for example ada@example.com." : undefined;
  const dateError = () => attempted() && !startDate();
  const placesError = () => attempted() && places() > 4 ? "Groups of five or more need a phone booking first." : undefined;
  const workshopError = () => attempted() && !workshop() ? "Choose a workshop." : undefined;
  const levelInvalid = () => attempted() && level() === "";
  const attendanceError = () => attempted() && !attendance() ? "Choose how you will attend." : undefined;
  const notesError = () => attempted() && notes().trim() === "" ? "Write anything we should know, or \"None\" if there is nothing." : undefined;
  const codeInvalid = () => attempted() && code().length < 6;
  const termsInvalid = () => attempted() && !terms();
  const referralError = () => attempted() && referral().trim() !== "" && referral().trim().length < 4
    ? "Referral codes are at least four characters, or leave the field blank." : undefined;
  const dietaryError = () => attempted() && dietary().trim() === "" ? "Tell us about dietary needs, or write \"None\"." : undefined;

  const errorCount = createMemo(() => [
    nameError(), emailError(), dateError(), placesError(), workshopError(), levelInvalid(),
    attendanceError(), notesError(), codeInvalid(), termsInvalid(), referralError(), dietaryError(),
  ].filter(Boolean).length);

  const applyCoupon = () => {
    setCouponAttempted(true);
    setCouponApplied(coupon().trim().toUpperCase() === "WELCOME10");
  };
  const couponInvalid = () => couponAttempted() && !couponApplied();

  const submit = () => {
    setAttempted(true);
    if (errorCount() === 0) setEnrolled(true);
  };

  return (
    <div style={{ padding: "var(--ds-space-4)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={3}>
        <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", "justify-content": "space-between", gap: "var(--ds-space-3)" }}>
          <Text as="h1" size="xl" weight="semibold">Workshop enrolment</Text>
          <Text size="sm" color="muted">Submit empty to see every error at once.</Text>
        </div>
        <Show when={attempted() && errorCount() > 0}>
          <ErrorMessage size="md">{errorCount()} {errorCount() === 1 ? "field needs" : "fields need"} attention before this enrolment can be sent.</ErrorMessage>
        </Show>
        <Show when={enrolled()}>
          <Note tone="success" title="Enrolled" onClose={() => setEnrolled(false)}>
            {name().trim()} — {workshop()?.replace("solid", "SolidJS components, hands-on").replace("testing", "Testing the UI with Bombadil").replace("cli", "Shipping a CLI with the design system")}, {places()} {places() === 1 ? "place" : "places"}. A confirmation is on its way to {email().trim()}.
          </Note>
        </Show>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} md={7}>
            <Card title="Your details">
              <Stack gap={3}>
                <TextField label="Full name" value={name()} onInput={(e) => setName(e.currentTarget.value)} placeholder="Ada Lovelace"
                  hint="As it appears on the certificate." error={nameError()} />
                <TextField label="Email" type="email" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} placeholder="ada@example.com"
                  hint="We only email about this workshop." error={emailError()} />
                <div>
                  <TextField label="Dietary needs" id="app-20-dietary" aria-label="Dietary needs" value={dietary()}
                    onInput={(e) => setDietary(e.currentTarget.value)} placeholder="Vegetarian, allergies, or None" error={dietaryError()} />
                </div>
                <Label required disabled for="app-20-invoice">Invoice address</Label>
                <TextField id="app-20-invoice" aria-label="Invoice address" value="Northgate College, 4 Mill Lane" disabled />
                <NumberField label="Places" value={places()} onChange={setPlaces} min={1} max={8} step={1}
                  hint="One booking can cover up to four people." error={placesError()} />
                <Textarea resize="vertical" label="Anything we should know?" value={notes()} onChange={setNotes} rows={3}
                  placeholder="Access needs, questions for the tutor, or None" hint="Read by the tutor before the day."
                  error={notesError()} />
                <Field label="Organisation" disabled>
                  {(c) => <input class="ds-input" {...c} value="Northgate College" />}
                </Field>
                <Field label="Referral code" description="Optional. A code from a past attendee." error={referralError()}>
                  {(c) => <input class="ds-input" {...c} value={referral()} placeholder="e.g. ADA-2026"
                    onInput={(e) => setReferral(e.currentTarget.value)} />}
                </Field>
              </Stack>
            </Card>
          </GridItem>

          <GridItem xs={12} md={5}>
            <Stack gap={3}>
              <Card title="Workshop">
                <Stack gap={3}>
                  <Select label="Workshop" description="Three workshops, one room, one tutor each." error={workshopError()}
                    options={WORKSHOPS} value={workshop() ?? undefined} onChange={setWorkshop} placeholder="Choose a workshop" />
                  <NativeSelect aria-label="Experience level" placeholder="Experience level" invalid={levelInvalid()}
                    value={level()} onChange={(e) => setLevel(e.currentTarget.value)} options={LEVELS} />
                  <Radio label="Attendance" hint="Remote places join by video link, sent the day before." error={attendanceError()}
                    options={[
                      { value: "in-person", label: "In person", description: "Northgate College, room 2" },
                      { value: "remote", label: "Remote" },
                    ]} value={attendance()} onChange={setAttendance} />
                  <DatePicker native={false} aria-label="Preferred start date" value={startDate()} onChange={setStartDate}
                    max={new Date(2027, 1, 28)} clearable />
                  <Show when={dateError()}><ErrorMessage>Choose a start date, up to 28 February 2027.</ErrorMessage></Show>
                </Stack>
              </Card>

              <Card title="Verify and discount">
                <Stack gap={3}>
                  <div>
                    <InputOtp type="number" length={6} label="Verification code" value={code()} onChange={setCode} invalid={codeInvalid()} />
                    <Text size="sm" color="muted">Six digits, from the message after step 1. The phone field unlocks once it is complete.</Text>
                  </div>
                  <InputGroup invalid={couponInvalid()} aria-label="Coupon code">
                    <InputGroupAddon align="start"><InputGroupText>CODE</InputGroupText></InputGroupAddon>
                    <InputGroupInput value={coupon()} onInput={(e) => { setCoupon(e.currentTarget.value); setCouponApplied(false); }}
                      placeholder="WELCOME10" aria-label="Coupon code" />
                    <InputGroupAddon align="end">
                      <InputGroupButton onClick={applyCoupon}>Apply</InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                  <Show when={couponAttempted() && !couponApplied()}>
                    <ErrorMessage>That code is not recognised. Try WELCOME10, or leave the field blank.</ErrorMessage>
                  </Show>
                  <Show when={couponApplied()}>
                    <Text size="sm" color="success">WELCOME10 applied — 10% off.</Text>
                  </Show>
                  <InputGroup disabled={code().length < 6} aria-label="Phone for reminders">
                    <InputGroupAddon align="start"><InputGroupText>+44</InputGroupText></InputGroupAddon>
                    <InputGroupInput placeholder="7700 900123" aria-label="Phone for reminders" />
                  </InputGroup>
                  <Checkbox label="I accept the booking terms" description="Full terms are on the workshop page; a refund is due until 7 days before."
                    checked={terms()} onChange={setTerms} invalid={termsInvalid()} />
                  <Checkbox label="Marketing emails" description="Set by your school — you cannot change this here." disabled defaultChecked />
                  <Switch label="Email reminders" checked={reminders()} onChange={setReminders} />
                  <Switch label="Text reminders" disabled />
                </Stack>
              </Card>
            </Stack>
          </GridItem>
        </Grid>

        <div style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-3)", "align-items": "center" }}>
          <Button onClick={submit}>Enrol</Button>
          <Button variant="secondary" onClick={() => { setAttempted(false); setEnrolled(false); setName(""); setEmail(""); setStartDate(null); setPlaces(1); setWorkshop(null); setLevel(""); setAttendance(""); setNotes(""); setCode(""); setCoupon(""); setCouponAttempted(false); setCouponApplied(false); setTerms(false); setReferral(""); setDietary(""); }}>Start again</Button>
          <Text size="sm" color="muted">{errorCount() > 0 ? `${errorCount()} error${errorCount() === 1 ? "" : "s"} to fix.` : "Every field is valid."}</Text>
        </div>
      </Stack>
    </div>
  );
}
