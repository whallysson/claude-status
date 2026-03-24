import type { Component, Config } from '../types';
import { modelComponent } from './model';
import { contextComponent } from './context';
import { workspaceComponent } from './workspace';
import { sessionComponent } from './session';
import { thinkingComponent } from './thinking';
import { rateLimitComponent } from './rate-limit';
import { vimModeComponent } from './vim-mode';
import { agentComponent } from './agent';
import { linesChangedComponent } from './lines-changed';
import { tokensComponent } from './tokens';
import { tokenSpeedComponent } from './token-speed';
import { contextUsageComponent } from './context-usage';
import { contextWarningComponent } from './context-warning';

const allComponents: Component[] = [
  modelComponent,
  contextComponent,
  workspaceComponent,
  sessionComponent,
  thinkingComponent,
  rateLimitComponent,
  vimModeComponent,
  agentComponent,
  linesChangedComponent,
  tokensComponent,
  tokenSpeedComponent,
  contextUsageComponent,
  contextWarningComponent,
];

export function buildComponentMap(config: Config): Map<string, Component> {
  const map = new Map<string, Component>();
  const enabledMap: Record<string, boolean> = {
    model: config.components.model.enabled,
    context: config.components.context.enabled,
    workspace: config.components.workspace.enabled,
    session: config.components.session.enabled,
    thinking: config.components.thinking.enabled,
    rateLimit: config.components.rateLimit.enabled,
    vimMode: config.components.vimMode.enabled,
    agent: config.components.agent.enabled,
    linesChanged: config.components.linesChanged.enabled,
    tokens: config.components.tokens.enabled,
    tokenSpeed: config.components.tokenSpeed.enabled,
    contextUsage: config.components.contextUsage.enabled,
    contextWarning: config.components.contextWarning.enabled,
  };

  for (const component of allComponents) {
    if (enabledMap[component.id] !== false) {
      map.set(component.id, component);
    }
  }

  return map;
}
