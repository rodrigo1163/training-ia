import type {
  GenerateStarterQuestionInput,
  GenerateStarterQuestionOutput,
} from "../../types/chat";

export class StarterQuestionRequestError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function generateStarterQuestion(
  input: GenerateStarterQuestionInput,
): Promise<GenerateStarterQuestionOutput> {
  const response = await fetch(
    `${input.apiUrl.replace(/\/$/, "")}/public/chat/${encodeURIComponent(input.deploymentKey)}/starter-questions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: input.conversationId,
        userMessageId: input.userMessageId,
        slot: input.slot,
        clickedQuestion: input.clickedQuestion,
      }),
      signal: input.signal,
    },
  );

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new StarterQuestionRequestError(
      response.status,
      payload?.message ?? "Não foi possível gerar uma pergunta inicial.",
    );
  }

  const payload = (await response.json()) as {
    starterQuestion?: Partial<GenerateStarterQuestionOutput>;
  };
  const starterQuestion = payload.starterQuestion;
  if (
    !starterQuestion ||
    (typeof starterQuestion.question !== "string" &&
      starterQuestion.question !== null)
  ) {
    throw new StarterQuestionRequestError(
      502,
      "O backend retornou uma pergunta inicial inválida.",
    );
  }

  return { question: starterQuestion.question ?? null };
}
