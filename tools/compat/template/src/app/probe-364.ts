import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { ChatComponent, type ChatMessage } from '@lifecorner/angular-ui-kit/chat';

/**
 * 3.64 (request 089), rendered on the server:
 * - AC-15: `hitArea="touch"` puts `btn-hit-touch` on the inner `<button>` of
 *   `lc-button` and on the `<a lcButton>` itself, and the 1023.98 px rule is in
 *   the page's CSS before JS; `hitArea="visual"` renders the plain classes.
 * - AC-13: the same in a chat message footer.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-364',
  imports: [ButtonComponent, ButtonLinkComponent, ChatComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="compat-hit-364" lang="de">
      <lc-button variant="outline" size="sm" hitArea="touch">Aufgabe öffnen</lc-button>
      <a lcButton variant="ghost" size="md" hitArea="touch" href="/projekte">Projekte</a>
      <lc-button variant="outline" size="sm" hitArea="visual">Zuweisen</lc-button>
    </div>
    <div id="compat-chat-364" lang="de" style="height: 360px;">
      <lc-chat title="Support" [messages]="messages">
        <ng-template #messageFooter let-msg>
          @if (msg.role === 'agent') {
            <lc-button variant="outline" size="sm" hitArea="touch">Aufgabe öffnen</lc-button>
          }
        </ng-template>
      </lc-chat>
    </div>
  `,
})
export class Probe364 {
  protected readonly messages: ChatMessage[] = [
    { id: 'q', role: 'user', content: 'Ist der Kran gebucht?', timestamp: new Date(2026, 11, 10, 9, 15) },
    { id: 'a', role: 'agent', content: 'Noch nicht.', timestamp: new Date(2026, 11, 10, 9, 15) },
  ];
}
