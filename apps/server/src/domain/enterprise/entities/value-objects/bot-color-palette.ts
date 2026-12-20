import { ValueObject } from '@/core/entities/value-object';
import type { ChatColorPalette } from '@training-ia/contracts';

export interface BotColorPaletteProps extends ChatColorPalette {}

export class BotColorPalette extends ValueObject<BotColorPaletteProps> {
  get chatBackgroundColor() {
    return this.props.chatBackgroundColor;
  }

  get headerFooterBackgroundColor() {
    return this.props.headerFooterBackgroundColor;
  }

  get footerBackgroundColor() {
    return this.props.footerBackgroundColor;
  }

  get inputBackgroundColor() {
    return this.props.inputBackgroundColor;
  }

  get inputTextColor() {
    return this.props.inputTextColor;
  }

  get starterQuestionsTextColor() {
    return this.props.starterQuestionsTextColor;
  }

  get assistantMessageBackgroundColor() {
    return this.props.assistantMessageBackgroundColor;
  }

  get assistantMessageTextColor() {
    return this.props.assistantMessageTextColor;
  }

  get userMessageBackgroundColor() {
    return this.props.userMessageBackgroundColor;
  }

  get userMessageTextColor() {
    return this.props.userMessageTextColor;
  }

  get launcherBackgroundColor() {
    return this.props.launcherBackgroundColor;
  }

  get chatBorderColor() {
    return this.props.chatBorderColor;
  }

  toContract(): ChatColorPalette {
    return { ...this.props };
  }

  static create(props: BotColorPaletteProps) {
    return new BotColorPalette(props);
  }
}
