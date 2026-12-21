import { ValueObject } from '@/core/entities/value-object';
import type { ChatColorPalette } from '@training-ia/contracts';

export interface BotColorPaletteProps extends ChatColorPalette {}

export class BotColorPalette extends ValueObject<BotColorPaletteProps> {
  get chatBackgroundColor() {
    return this.props.chatBackgroundColor;
  }

  set chatBackgroundColor(chatBackgroundColor: string | null) {
    this.props.chatBackgroundColor = chatBackgroundColor;
  }

  get headerFooterBackgroundColor() {
    return this.props.headerFooterBackgroundColor;
  }

  set headerFooterBackgroundColor(headerFooterBackgroundColor: string | null) {
    this.props.headerFooterBackgroundColor = headerFooterBackgroundColor;
  }

  get footerBackgroundColor() {
    return this.props.footerBackgroundColor;
  }

  set footerBackgroundColor(footerBackgroundColor: string | null) {
    this.props.footerBackgroundColor = footerBackgroundColor;
  }

  get inputBackgroundColor() {
    return this.props.inputBackgroundColor;
  }

  set inputBackgroundColor(inputBackgroundColor: string | null) {
    this.props.inputBackgroundColor = inputBackgroundColor;
  }

  get inputTextColor() {
    return this.props.inputTextColor;
  }

  set inputTextColor(inputTextColor: string | null) {
    this.props.inputTextColor = inputTextColor;
  }

  get starterQuestionsTextColor() {
    return this.props.starterQuestionsTextColor;
  }

  set starterQuestionsTextColor(starterQuestionsTextColor: string | null) {
    this.props.starterQuestionsTextColor = starterQuestionsTextColor;
  }

  get assistantMessageBackgroundColor() {
    return this.props.assistantMessageBackgroundColor;
  }

  set assistantMessageBackgroundColor(
    assistantMessageBackgroundColor: string | null,
  ) {
    this.props.assistantMessageBackgroundColor = assistantMessageBackgroundColor;
  }

  get assistantMessageTextColor() {
    return this.props.assistantMessageTextColor;
  }

  set assistantMessageTextColor(assistantMessageTextColor: string | null) {
    this.props.assistantMessageTextColor = assistantMessageTextColor;
  }

  get userMessageBackgroundColor() {
    return this.props.userMessageBackgroundColor;
  }

  set userMessageBackgroundColor(userMessageBackgroundColor: string | null) {
    this.props.userMessageBackgroundColor = userMessageBackgroundColor;
  }

  get userMessageTextColor() {
    return this.props.userMessageTextColor;
  }

  set userMessageTextColor(userMessageTextColor: string | null) {
    this.props.userMessageTextColor = userMessageTextColor;
  }

  get launcherBackgroundColor() {
    return this.props.launcherBackgroundColor;
  }

  set launcherBackgroundColor(launcherBackgroundColor: string | null) {
    this.props.launcherBackgroundColor = launcherBackgroundColor;
  }

  get chatBorderColor() {
    return this.props.chatBorderColor;
  }

  set chatBorderColor(chatBorderColor: string | null) {
    this.props.chatBorderColor = chatBorderColor;
  }

  toContract(): ChatColorPalette {
    return { ...this.props };
  }

  static create(props: BotColorPaletteProps) {
    return new BotColorPalette(props);
  }
}
