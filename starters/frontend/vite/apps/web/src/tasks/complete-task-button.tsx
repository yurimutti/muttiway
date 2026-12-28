import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";

import { Button } from "@acme/ui/components/button";
import { Spinner } from "@acme/ui/components/spinner";
import { toast } from "@acme/ui/components/toast";
import { Check } from "@acme/ui/icons";

import { useCompleteTask, type Task } from "./queries.ts";

const COMPLETE_COPY = {
  action: msg`Complete`,
  failed: msg`Couldn't complete that task`,
  retry: msg`Try again in a moment.`,
} as const;

export function CompleteTaskButton({ task }: { task: Task }) {
  const { i18n } = useLingui();
  const complete = useCompleteTask();

  if (task.status === "completed") return null;

  const handleComplete = () => {
    complete.mutate(task.id, {
      onError: () => {
        toast.add({
          id: "complete-task-failed",
          type: "error",
          title: i18n._(COMPLETE_COPY.failed),
          description: i18n._(COMPLETE_COPY.retry),
        });
      },
    });
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={i18n._(COMPLETE_COPY.action)}
      onClick={handleComplete}
      disabled={complete.isPending}
    >
      <CompleteIcon isPending={complete.isPending} />
    </Button>
  );
}

function CompleteIcon({ isPending }: { isPending: boolean }) {
  if (isPending) return <Spinner aria-hidden="true" />;
  return <Check />;
}
