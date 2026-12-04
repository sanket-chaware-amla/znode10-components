import { useState } from "react";
import { Button, Card, Checkbox, FormField, FormGrid, PasswordInput, RadioGroup, Select, Switch, TextArea, TextInput } from "../src";

/** A form card: label, required star, help, hint and error come from FormField; the inputs pick them up. */
export function FormExample() {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const nameError = submitted && !name.trim() ? "Enter the store name." : undefined;

  return (
    <Card title="Store Details" description="Fields marked * are required.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <FormGrid>
          <FormField id="store-name" label="Store Name" required hint="Shown to buyers." error={nameError}>
            <TextInput value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
          </FormField>
          <FormField id="store-code" label="Store Code" help="A short unique code, letters and digits only.">
            <TextInput />
          </FormField>
          <FormField id="store-type" label="Store Type" required>
            <Select
              placeholder="Select a type"
              options={[
                { value: "b2b", label: "B2B" },
                { value: "b2c", label: "B2C" },
              ]}
            />
          </FormField>
          <FormField id="store-locales" label="Languages">
            <Select mode="multiple" placeholder="Select languages" options={[{ value: "en", label: "English" }, { value: "fr", label: "French" }]} />
          </FormField>
          <FormField id="store-password" label="Admin Password">
            <PasswordInput autoComplete="new-password" />
          </FormField>
          <FormField id="store-mode" label="Store Mode" labelFor={false}>
            <RadioGroup options={[{ value: "live", label: "Live" }, { value: "preview", label: "Preview" }]} defaultValue="live" />
          </FormField>
          <FormField id="store-notes" label="Notes" wide>
            <TextArea rows={3} maxLength={500} showCount />
          </FormField>
          <FormField id="store-active" label="Active" layout="rows">
            <Switch defaultChecked />
          </FormField>
          <Checkbox>Send a welcome email</Checkbox>
        </FormGrid>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 }}>
          <Button>Cancel</Button>
          <Button kind="primary" htmlType="submit">
            Save
          </Button>
        </div>
      </form>
    </Card>
  );
}
