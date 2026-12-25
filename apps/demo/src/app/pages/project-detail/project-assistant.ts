import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { ChatComponent, type ChatMessage, type ChatSendEvent } from '@lifecorner/angular-ui-kit/chat';
import { ChoicePromptComponent, type ChoicePromptDecision, type ChoicePromptOption } from '@lifecorner/angular-ui-kit/choice-prompt';
import { me, projectStatus, tasks, type Project } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** The assistant of a project, with a scripted conversation; nothing leaves the page. */
@Component({
  selector: 'demo-project-assistant',
  imports: [ButtonComponent, ChatComponent, ChoicePromptComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-assistant.html',
  styles: ':host { display: block; min-height: 0; }',
})
export class ProjectAssistant {
  readonly project = input.required<Project>();
  /** The visitor wants to see the plan or the tasks. */
  readonly showPlan = output<void>();
  readonly showTasks = output<void>();

  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().detail);
  private timer: ReturnType<typeof setTimeout> | undefined;

  private readonly extra = signal<readonly ChatMessage[]>([]);
  protected readonly streaming = signal(false);
  protected readonly decided = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected readonly messages = computed((): ChatMessage[] => {
    const de = this.lang.lang() === 'de';
    const open = tasks.filter((task) => task.project === this.project().slug && task.status !== 'done');
    const answer =
      this.project().slug === 'halmgrund-green-roof'
        ? de
          ? 'Noch nicht. Er soll am 23. und 24. November vor Ort sein, aber die Aufgabe „Kran für Montag buchen“ ist offen und liegt bei Jonas Weber.'
          : 'Not yet. It should be on site on 23 and 24 November, but the task "Book the crane for Monday" is open and assigned to Jonas Weber.'
        : de
          ? `Dafür ist kein Kran nötig. Offen: ${open.map((task) => `„${this.lang.text(task.title)}“ (${task.assignee})`).join(', ') || 'nichts'}.`
          : `No crane is needed here. Open: ${open.map((task) => `"${this.lang.text(task.title)}" (${task.assignee})`).join(', ') || 'nothing'}.`;
    const at = new Date(2026, 10, 17, 9, 15);
    const name = this.t().assistant;
    return [
      { id: 'q1', role: 'user', content: this.t().question, name: me.name, timestamp: at },
      { id: 'a1', role: 'agent', content: answer, name, timestamp: at },
      { id: 'a2', role: 'agent', content: this.t().choice, name, timestamp: at },
      ...this.extra(),
    ];
  });
  protected readonly choices = computed((): ChoicePromptOption[] => {
    const person = tasks.find((task) => task.project === this.project().slug && task.status !== 'done')?.assignee ?? this.project().lead;
    return [
      { value: 'remind', label: this.lang.lang() === 'de' ? `${person} erinnern` : `Remind ${person}`, recommended: true },
      { value: 'plan', label: this.t().showPlan },
    ];
  });

  protected send(event: ChatSendEvent): void {
    this.say(event.content);
  }
  protected decide(decision: ChoicePromptDecision): void {
    this.decided.set(true);
    if (decision.optionId === 'plan') this.showPlan.emit();
    this.say(this.choices().find((choice) => choice.value === decision.optionId)?.label ?? decision.customText ?? '');
  }

  /** The visitor's turn, and an answer after a short pause. */
  private say(content: string): void {
    this.extra.update((list) => [...list, { id: `u${list.length}`, role: 'user', content, name: me.name, timestamp: new Date() }]);
    this.streaming.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const p = this.project();
      const [name, status] = [this.lang.text(p.name), this.lang.text(projectStatus[p.status])];
      const text =
        this.lang.lang() === 'de'
          ? `${name} steht bei ${this.lang.percent(p.progress)} (${status}). ${p.lead} kümmert sich darum.`
          : `${name} is at ${this.lang.percent(p.progress)} (${status}). ${p.lead} is on it.`;
      this.extra.update((list) => [...list, { id: `r${list.length}`, role: 'agent', content: text, name: this.t().assistant, timestamp: new Date() }]);
      this.streaming.set(false);
    }, 900);
  }
}
