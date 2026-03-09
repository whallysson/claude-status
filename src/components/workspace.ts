import type { Component, StatusLineInput, RenderContext } from '../types';
import { fg } from '../render/ansi';
import { getGitInfo } from '../services/git';
import path from 'path';

export const workspaceComponent: Component = {
  id: 'workspace',
  render(input: StatusLineInput, ctx: RenderContext): string | null {
    const cwd = input.cwd || input.workspace.current_dir;
    if (!cwd) return null;

    const dirName = path.basename(cwd);
    const { colors } = ctx.theme;
    const parts: string[] = [];

    parts.push(fg(colors.accent, dirName, ctx.colorMode));

    const gitConfig = ctx.config.components.workspace.git;
    if (gitConfig.enabled) {
      const git = getGitInfo(cwd);
      if (git?.branch) {
        let branchStr = git.branch;
        if (gitConfig.showDirty && git.dirty) {
          branchStr += fg(colors.danger, '*', ctx.colorMode);
        }
        parts.push(fg(colors.success, `(${branchStr})`, ctx.colorMode));
      }
    }

    return parts.join(' ');
  },
};
