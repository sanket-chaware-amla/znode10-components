import { InfoCircleOutlined, WarningOutlined, CloseCircleOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Callout, DialogFrame, ErrorBanner, LoadingBlock, TextInput, FormField } from "../../src";
import { useState } from "react";
import { Row, Variant, type DemoGroup } from "./Variant";

function DialogDemo({ variant }: { variant: "basic" | "danger" | "secondary" }) {
  const [open, setOpen] = useState(false);
  const label = variant === "basic" ? "Open a form dialog" : variant === "danger" ? "Open a delete dialog" : "Open with a second choice";
  return (
    <>
      <Button kind={variant === "danger" ? "danger" : "secondary"} onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open && variant === "basic" && (
        <DialogFrame
          title="Add Note"
          subtitle="Notes are visible to your team only."
          badge={{ icon: <PlusOutlined /> }}
          closeLabel="Close"
          onCancel={() => setOpen(false)}
          primary={{ label: "Save", onClick: () => setOpen(false) }}
          footerStart={<span>1 of 2 filled</span>}
        >
          <FormField id="dlg-note" label="Note" required>
            <TextInput />
          </FormField>
        </DialogFrame>
      )}
      {open && variant === "danger" && (
        <DialogFrame
          title="Delete Account?"
          subtitle="Acme Corp and its 12 users will be removed. This can't be undone."
          badge={{ icon: <WarningOutlined />, tone: "danger" }}
          onCancel={() => setOpen(false)}
          primary={{ label: "Delete", danger: true, onClick: () => setOpen(false) }}
          width={440}
        >
          <p style={{ margin: 0 }}>Orders placed by this account stay in the order history.</p>
        </DialogFrame>
      )}
      {open && variant === "secondary" && (
        <DialogFrame
          title="Leave this page?"
          subtitle="You have changes that aren't saved."
          onCancel={() => setOpen(false)}
          secondary={{ label: "Discard", onClick: () => setOpen(false) }}
          primary={{ label: "Save and Leave", onClick: () => setOpen(false) }}
          width={480}
        >
          <p style={{ margin: 0 }}>Save them now, or discard them and leave.</p>
        </DialogFrame>
      )}
    </>
  );
}

export const feedbackGroup: DemoGroup = {
  key: "feedback",
  heading: "Feedback and dialogs",
  demos: [
    {
      key: "callout",
      label: "Callout",
      description: "A tinted note inside a page or form.",
      render: () => (
        <Variant title="Tones">
          <div style={{ display: "grid", gap: 12 }}>
            <Callout icon={<InfoCircleOutlined />}>
              <b>brand</b>: changes apply to new orders only.
            </Callout>
            <Callout tone="warning" icon={<WarningOutlined />}>
              <b>warning</b>: this store has no shipping method yet.
            </Callout>
            <Callout tone="danger" icon={<CloseCircleOutlined />}>
              <b>danger</b>: payment for this order failed.
            </Callout>
            <Callout>Without an icon.</Callout>
          </div>
        </Variant>
      ),
    },
    {
      key: "error-banner",
      label: "ErrorBanner",
      description: "An announced error: what happened and what to do next, with Try Again.",
      render: () => (
        <>
          <Variant title="With Try Again">
            <ErrorBanner message="We couldn't load the orders. Check your connection and try again." onRetry={() => undefined} />
          </Variant>
          <Variant title="With another action">
            <ErrorBanner message="Your session has ended. Sign in again to continue." action={<Button kind="primary">Sign In</Button>} />
          </Variant>
          <Variant title="Message only">
            <ErrorBanner message="Some figures could not be loaded." />
          </Variant>
        </>
      ),
    },
    {
      key: "loading-block",
      label: "LoadingBlock",
      description: "Skeleton lines while a part of the page loads (marked aria-busy).",
      render: () => (
        <Row gap={24} align="flex-start">
          <div style={{ flex: "1 1 280px" }}>
            <Variant title="rows={4} (default)">
              <LoadingBlock />
            </Variant>
          </div>
          <div style={{ flex: "1 1 280px" }}>
            <Variant title="rows={2}, padded={false}">
              <LoadingBlock rows={2} padded={false} />
            </Variant>
          </div>
        </Row>
      ),
    },
    {
      key: "dialog-frame",
      label: "DialogFrame",
      description: "The one dialog structure: badge, title, subtitle, body and the footer buttons. Focus goes back to the opener on close.",
      render: () => (
        <Variant title="Variants" note="Open each one; Esc or Cancel closes it.">
          <Row>
            <DialogDemo variant="basic" />
            <DialogDemo variant="danger" />
            <DialogDemo variant="secondary" />
          </Row>
        </Variant>
      ),
    },
  ],
};
