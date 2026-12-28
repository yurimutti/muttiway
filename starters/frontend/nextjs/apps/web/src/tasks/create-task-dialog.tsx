import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";

import { Button } from "@acme/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@acme/ui/components/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@acme/ui/components/field";
import { Input } from "@acme/ui/components/input";
import { Plus } from "@acme/ui/icons";

import { isHttpError } from "../api/index.ts";
import { z } from "../libs/zod.ts";
import { useCreateTask } from "./queries.ts";

const CREATE_COPY = {
  action: msg`New task`,
  dialogTitle: msg`Create a task`,
  description: msg`Name what needs doing. It joins the list as open.`,
  title: msg`Title`,
  titleRequired: msg`Enter a title.`,
  titleTooLong: msg`That title is too long. Shorten it and try again.`,
  failed: msg`Couldn't create that task. Try again.`,
  submit: msg`Create`,
  creating: msg`Creating…`,
} as const;

// Why: the server owns the title limit, so its refusal is the only place the rule is stated; the tRPC code is how it travels.
function refusalCopy(error: Error): MessageDescriptor {
  if (isHttpError(error) && error.data?.code === "UNPROCESSABLE_CONTENT") {
    return CREATE_COPY.titleTooLong;
  }
  return CREATE_COPY.failed;
}

export function CreateTaskButton() {
  const { i18n } = useLingui();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline">
            <Plus data-icon="inline-start" />
            {i18n._(CREATE_COPY.action)}
          </Button>
        }
      />
      <DialogContent aria-labelledby={DIALOG_TITLE_ID}>
        <DialogHeader>
          <DialogTitle id={DIALOG_TITLE_ID}>
            {i18n._(CREATE_COPY.dialogTitle)}
          </DialogTitle>
          <DialogDescription>{i18n._(CREATE_COPY.description)}</DialogDescription>
        </DialogHeader>
        <CreateTaskForm onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

const DIALOG_TITLE_ID = "create-task-title";

function CreateTaskForm({ onDone }: { onDone: () => void }) {
  const { i18n } = useLingui();
  const createTask = useCreateTask();

  const form = useForm({
    defaultValues: { title: "" },
    onSubmit: async ({ value }) => {
      try {
        await createTask.mutateAsync(value.title.trim());
      } catch {
        // Why: the mutation holds the refusal and the form below renders it; rethrowing leaves the rejection unhandled.
        return;
      }

      onDone();
    },
  });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.Field
          name="title"
          validators={{
            onSubmit: z.string().trim().min(1, i18n._(CREATE_COPY.titleRequired)),
          }}
        >
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

            // Why: otherwise a refusal outlives the title it no longer describes.
            function handleTitleChange(title: string) {
              field.handleChange(title);
              createTask.reset();
            }

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>{i18n._(CREATE_COPY.title)}</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  autoComplete="off"
                  aria-invalid={isInvalid}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  disabled={createTask.isPending}
                />
                <FieldError errors={field.state.meta.errors} />
              </Field>
            );
          }}
        </form.Field>

        {createTask.error && (
          <FieldError>{i18n._(refusalCopy(createTask.error))}</FieldError>
        )}
      </FieldGroup>

      <div className="flex justify-end">
        <Button type="submit" disabled={createTask.isPending}>
          {createTask.isPending && i18n._(CREATE_COPY.creating)}
          {!createTask.isPending && i18n._(CREATE_COPY.submit)}
        </Button>
      </div>
    </form>
  );
}
