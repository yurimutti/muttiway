import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Badge } from "@acme/ui/components/badge";
import { buttonVariants } from "@acme/ui/components/button";
import { Card, CardContent } from "@acme/ui/components/card";
import { ShimmerButton } from "@acme/ui/components/shimmer-button";
import { AcmeMark, ArrowRight, Check, List, Plus } from "@acme/ui/icons";
import { cn } from "@acme/ui/lib/utils";
import Image from "next/image";

import { i18n } from "../locales/index.ts";
import { LandingHeader } from "./landing-header.tsx";
import { Reveal } from "./reveal.tsx";

const PRODUCT_URL = "https://app.example.com";
const TASKS_IMAGE_SRC = "/product/tasks.webp";
const GITHUB_URL = "https://github.com/acme/acme";
const CONTRIBUTE_URL = `${GITHUB_URL}/blob/main/CONTRIBUTING.md`;
const SELF_HOST_URL = `${GITHUB_URL}/blob/main/docs/how-to/self-host.md`;
const DOCUMENTATION_URL = `${GITHUB_URL}/tree/main/docs`;
const LICENSE_URL = `${GITHUB_URL}/blob/main/LICENSE`;

const COPY = {
  brand: msg`Acme`,
  product: msg`Product`,
  tasks: msg`Tasks`,
  project: msg`Project`,
  resources: msg`Resources`,
  publicBeta: msg`Public Beta 🎉`,
  heroTitle: msg`Keep track of your tasks.`,
  heroBody: msg`Create a task, see every task in one list, and complete the ones you have done. Acme keeps each task next to its status.`,
  openTheApp: msg`Open the app`,
  tryAcme: msg`Try Acme`,
  tasksAlt: msg`Acme tasks list showing each task and its status`,
  workflowTitle: msg`From creating to completing.`,
  workflowBody: msg`Every step works on the same list of tasks.`,
  createTitle: msg`Create`,
  createBody: msg`Give the task a title.`,
  listTitle: msg`List`,
  listBody: msg`See every task with its status.`,
  completeTitle: msg`Complete`,
  completeBody: msg`Complete a task you have done and keep it in the list.`,
  productTitle: msg`Every task, in one list.`,
  productBody: msg`A clear view of what is open and what is completed.`,
  tasksTitle: msg`See every task and its status.`,
  tasksBody: msg`Every task sits on one row with its status, so a completed task stays visible.`,
  viewTasks: msg`View your tasks`,
  github: msg`GitHub`,
  contribute: msg`Contribute`,
  selfHost: msg`Self-host`,
  finalTitle: msg`Keep your tasks in one place.`,
  finalBody: msg`Open the app and create your first task.`,
  documentation: msg`Documentation`,
  license: msg`License`,
  footerBody: msg`Task tracking for your own tasks.`,
  copyright: msg`© Acme. Open-source task tracking.`,
} as const;

const WORKFLOW = [
  { title: COPY.createTitle, body: COPY.createBody, icon: Plus },
  { title: COPY.listTitle, body: COPY.listBody, icon: List },
  { title: COPY.completeTitle, body: COPY.completeBody, icon: Check },
] as const;

const FOOTER_GROUPS = [
  {
    title: COPY.product,
    links: [{ label: COPY.tasks, href: "#tasks" }],
  },
  {
    title: COPY.project,
    links: [
      { label: COPY.github, href: GITHUB_URL },
      { label: COPY.contribute, href: CONTRIBUTE_URL },
      { label: COPY.selfHost, href: SELF_HOST_URL },
    ],
  },
  {
    title: COPY.resources,
    links: [
      { label: COPY.documentation, href: DOCUMENTATION_URL },
      { label: COPY.license, href: LICENSE_URL },
    ],
  },
] as const;

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <LandingHeader />
      <main className="mx-auto max-w-7xl px-6 pt-40">
        <Hero />
        <ProductShowcases />
        <Workflow />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}

function Hero() {
  return (
    <section id="top">
      <div className="flex items-center justify-center">
        <Badge variant="outline" className="h-auto px-4 py-2 text-sm font-medium">
          {i18n._(COPY.publicBeta)}
        </Badge>
      </div>
      <div className="mt-8 text-center">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">
          {i18n._(COPY.heroTitle)}
        </h1>
        <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">
          {i18n._(COPY.heroBody)}
        </p>
      </div>
      <div className="my-6 mb-12 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-x-4">
        <ShimmerButton
          render={<a href={PRODUCT_URL} aria-label={i18n._(COPY.openTheApp)} />}
          className="h-11 gap-2"
        >
          {i18n._(COPY.openTheApp)}
          <ArrowRight className="size-4" />
        </ShimmerButton>
      </div>
      <div className="relative">
        <Image
          src={TASKS_IMAGE_SRC}
          alt={i18n._(COPY.tasksAlt)}
          width={1440}
          height={900}
          // Why: the hero fills `main`'s max-w-7xl px-6 box, not the viewport; 100vw overstated it by the 48px gutter and made mobile emulation (412px at DPR 1.75) pick the 768w variant when 640w covers it.
          sizes="(min-width: 80rem) 1232px, calc(100vw - 3rem)"
          priority
          fetchPriority="high"
          className="h-auto w-full rounded-md border shadow-lg"
        />
      </div>
    </section>
  );
}

function Workflow() {
  return (
    <section id="how-it-works" className="py-24 sm:py-32">
      <SectionIntro title={COPY.workflowTitle} body={COPY.workflowBody} />
      <ol className="relative z-10 grid grid-cols-1 md:grid-cols-3">
        {WORKFLOW.map((step, index) => (
          <WorkflowStep
            key={step.title.id}
            title={step.title}
            body={step.body}
            icon={step.icon}
            index={index}
          />
        ))}
      </ol>
    </section>
  );
}

function WorkflowStep({
  title,
  body,
  icon: Icon,
  index,
}: {
  title: MessageDescriptor;
  body: MessageDescriptor;
  icon: typeof Plus;
  index: number;
}) {
  return (
    <Reveal
      as="li"
      amount={0.3}
      delayMs={index * 150}
      durationMs={500}
      distancePx={40}
      className={cn(
        "group/feature relative flex flex-col py-10 lg:border-r",
        index === 0 && "lg:border-l",
      )}
    >
      <div className="pointer-events-none absolute inset-0 size-full bg-linear-to-t from-muted to-transparent opacity-0 transition duration-200 group-hover/feature:opacity-100" />
      <div className="relative z-10 mb-4 px-10 text-muted-foreground transition duration-200 group-hover/feature:scale-101 group-hover/feature:text-primary">
        <Icon />
      </div>
      <div className="relative z-10 mb-2 px-10 text-lg font-bold">
        <div className="absolute inset-y-0 left-0 h-6 w-1 origin-center rounded-tr-full rounded-br-full bg-border transition-colors duration-200 group-hover/feature:bg-primary" />
        <span className="inline-block transition duration-200 group-hover/feature:translate-x-2">
          {i18n._(title)}
        </span>
      </div>
      <p className="relative z-10 max-w-xs px-10 text-sm text-muted-foreground">
        {i18n._(body)}
      </p>
    </Reveal>
  );
}

function ProductShowcases() {
  return (
    <section id="product" className="pt-24 sm:pt-32">
      <SectionIntro title={COPY.productTitle} body={COPY.productBody} />
      <div className="space-y-6">
        <Reveal amount={0.3} durationMs={600}>
          <Card
            id="tasks"
            className="group h-full border transition-shadow duration-300 hover:shadow-lg"
          >
            <CardContent className="grid items-center gap-8 p-6 lg:grid-cols-5 lg:p-8">
              <div className="lg:col-span-2">
                <Badge variant="outline" className="mb-4">
                  {i18n._(COPY.tasks)}
                </Badge>
                <h2 className="mb-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {i18n._(COPY.tasksTitle)}
                </h2>
                <p className="text-lg leading-8 text-muted-foreground">
                  {i18n._(COPY.tasksBody)}
                </p>
                <a
                  href={PRODUCT_URL}
                  className={buttonVariants({
                    className: "mt-8 rounded-full",
                    variant: "outline",
                  })}
                >
                  {i18n._(COPY.viewTasks)}
                  <ArrowRight data-icon="inline-end" />
                </a>
              </div>
              <Image
                src={TASKS_IMAGE_SRC}
                alt={i18n._(COPY.tasksAlt)}
                width={1440}
                height={900}
                // Why: sized to the card's content box so mobile resolves to the 640w variant the hero picks, because two different variants would make one page download both.
                sizes="(min-width: 64rem) 60vw, calc(100vw - 6rem)"
                className="w-full rounded-md border shadow-lg lg:col-span-3"
              />
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="rounded-xl border bg-muted/40 py-24 sm:py-32">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <Badge variant="outline" className="mb-4">
          {i18n._(COPY.publicBeta)}
        </Badge>
        <h2 className="mb-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {i18n._(COPY.finalTitle)}
        </h2>
        <p className="mb-8 text-lg text-muted-foreground">{i18n._(COPY.finalBody)}</p>
        <div className="flex justify-center">
          <ShimmerButton
            render={<a href={PRODUCT_URL} aria-label={i18n._(COPY.tryAcme)} />}
            className="h-11 gap-2"
          >
            {i18n._(COPY.tryAcme)}
            <ArrowRight className="size-4" />
          </ShimmerButton>
        </div>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="col-span-1">
            <a
              href="#top"
              className="mb-4 flex items-center gap-2"
              aria-label={i18n._(COPY.brand)}
            >
              <AcmeMark className="size-8" />
              <span className="font-display text-xl font-bold">{i18n._(COPY.brand)}</span>
            </a>
            <p className="text-sm text-muted-foreground">{i18n._(COPY.footerBody)}</p>
          </div>
          {FOOTER_GROUPS.map((group) => (
            <nav key={group.title.id} aria-label={i18n._(group.title)}>
              <h3 className="mb-4 text-sm font-semibold">{i18n._(group.title)}</h3>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {i18n._(link.label)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 border-t pt-8 text-center">
          <p className="text-sm text-muted-foreground">{i18n._(COPY.copyright)}</p>
        </div>
      </div>
    </footer>
  );
}

function SectionIntro({
  title,
  body,
}: {
  title: MessageDescriptor;
  body: MessageDescriptor;
}) {
  return (
    <Reveal className="mb-16 text-center" amount={0.5} durationMs={600}>
      <h2 className="mb-4 font-display text-4xl font-bold md:text-5xl">
        {i18n._(title)}
      </h2>
      <p className="mx-auto max-w-3xl text-lg text-muted-foreground md:text-xl">
        {i18n._(body)}
      </p>
    </Reveal>
  );
}
