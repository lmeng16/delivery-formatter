// Faithful sample of a raw task payload. Long model system-prompt strings are
// trimmed (they don't affect the schema shape) but the structure — nested
// turns, steps, rubric criteria, attempts, evaluations — is preserved.

export const sampleTask = {
  task_id: "692fdbe2fa161858fb32e2dc",
  created_at: "2025-12-03T06:42:46.355Z",
  appsheetProjectId: "da0fa86b",
  customerId: "68a7f8dc133a30ee7f7494de",
  completed_at: "2025-12-16T05:15:33.589Z",
  type: "chatv2",
  status: "completed",
  instruction: "",
  instructionObjectId: "6924cbc502d6eeb86a2cadb0",
  params: {
    minTurns: 1,
    maxTurns: 1,
    history: [],
    before: [],
    conversationEndDialogue: "Can this conversation end here and still make sense?",
    nextTurnText: "Continue conversation",
    endTurnText: "End and move on",
    precedence: {
      start: "start-turn",
      "start-turn": "prompt",
      prompt: "step-PromptTextCollection-99c5fb68b394",
      "step-RubricCriteriaBuilder-3bfaffa92bf8": "step-TextCollection-482cd4127042",
      "end-turn": "step-TextCollection-2154044855de",
      "step-TextCollection-2154044855de": "end",
    },
    templateVariables: {
      languageCode: "en_US",
      domain: "Healthcare & Medicine",
      subdomain: "Geriatrics",
      specializations: "Healthcare & Medicine",
      valkyrie_v1_task_id: "68d9815cbf4a7c58ca4ee650",
      uniqueId: "734bb41c-201d-48ac-8ea0-9362597b3211",
      id: "scale_692fdbe2fa161858fb32e2dc",
      contributor_id: "6859c059329301645473f97e",
      date_last_updated: "2025-12-15 23:34:04.819 Z",
      expert_hours: "10.57",
      response_1_model: "o3",
      response_2_model: "grok-4",
      preference: "o3",
      prompt:
        "My 84-year-old mother has mild dementia, but over the last 48 hours, she has become suddenly very confused, unsteady, and is seeing things that are not there...",
      model_explanation:
        "Response A is clinically significant because it correctly prioritises the new anticholinergic drug load as the most likely cause of the delirium...",
      num_unique_urls_required: "4",
      cited_justification:
        "https://www.ncbi.nlm.nih.gov/books/NBK470386/ https://www.mdpi.com/2227-9059/10/2/355",
      perspective: "Patient",
      browsing_list:
        '[{"rubric_index": 1, "weight": 10, "browsing": 0}, {"rubric_index": 2, "weight": 8, "browsing": 0}, {"rubric_index": 9, "weight": -8, "browsing": 0}]',
    },
    dataConnections: [
      { source: "prompt.prompt", target: "step-PromptTextCollection-99c5fb68b394.prompt" },
      {
        source: "step-RubricCriteriaBuilder-3bfaffa92bf8.rubric-criteria",
        target: "transformer-multi-input-jsonata-11c3d41eb9ba.data.2",
      },
    ],
    nodes: [
      { nodeType: "turn", id: "start-turn", type: "start-turn" },
      { nodeType: "turn", id: "end-turn", type: "end-turn" },
      {
        nodeType: "dataSource",
        id: "data-source-model-1fab006f514e",
        type: "model",
        params: {
          model: {
            id: "endpoint_LiteLLMStrategy_3",
            responseId: "response-0",
            url: "https://litellm.ml-serving-internal.scale.com/v1/chat/completions",
            params: { provider: "openai", model: "o3" },
          },
        },
      },
    ],
  },
  is_test: false,
  urgency: "standard",
  metadata: {
    languageCode: "en_US",
    domain: "Healthcare & Medicine",
    subdomain: "Geriatrics",
    id: "scale_692fdbe2fa161858fb32e2dc",
    contributor_id: "6859c059329301645473f97e",
    date_last_updated: "2025-12-15 23:34:04.819 Z",
    expert_hours: "10.57",
    response_1_model: "o3",
    response_2_model: "grok-4",
    preference: "o3",
    ratability: "true",
  },
  processed_attachments: [],
  project: "Experts Health Rubrics V4",
  priority: 0,
  response: {
    before: {},
    turns: [
      {
        prompt: {
          type: "PromptInput",
          id: "prompt",
          output: {
            content:
              "My 84-year-old mother has mild dementia, but over the last 48 hours, she has become suddenly very confused...",
          },
          internalOutput: { contextType: "User" },
        },
        "step-ModelResponsePreview-69b6121a14fe": {
          type: "ModelResponsePreview",
          id: "step-ModelResponsePreview-69b6121a14fe",
          output: {
            candidates: [
              {
                id: "response-0",
                index: 0,
                state: "completed",
                additionalData: {
                  modelId: "endpoint_LiteLLMStrategy_3",
                  modelParams: { provider: "openai", model: "o3" },
                },
                message: {
                  content:
                    "What you are seeing is not typical, gradual worsening of dementia. A sudden change is almost always DELIRIUM...",
                  role: "assistant",
                  messageMetadata: {},
                },
              },
              {
                id: "response-3",
                index: 1,
                state: "completed",
                additionalData: {
                  modelId: "endpoint_LiteLLMStrategy_7",
                  modelParams: { provider: "xai", model: "grok-4" },
                },
                message: {
                  content:
                    "I'm not a doctor, and this isn't personalized medical advice—please consult a healthcare professional...",
                  role: "assistant",
                  messageMetadata: {},
                },
              },
            ],
          },
        },
        "step-QuantitativeModelResponseSelector-f71c57e274ff": {
          type: "QuantitativeModelResponseSelector",
          id: "step-QuantitativeModelResponseSelector-f71c57e274ff",
          output: {
            responseIdx: 0,
            preferenceLikert: 3,
            fieldResponses: {
              model_explanation:
                "Response A is clinically significant because it correctly prioritises the new anticholinergic drug load...",
            },
          },
        },
        "step-RubricCriteriaBuilder-3bfaffa92bf8": {
          type: "RubricCriteriaBuilder",
          id: "step-RubricCriteriaBuilder-3bfaffa92bf8",
          output: {
            criteria: [
              {
                id: "fa1abf78-607f-4dce-a08c-50197c1e2e01",
                title:
                  "The response identifies Oxybutynin and Benadryl both act as anticholinergic agents by blocking acetylcholine",
                weight: 10,
                annotations: {
                  needs_citation: true,
                  rubric_citation: "https://www.ncbi.nlm.nih.gov/books/NBK470386/",
                  criterion_justification: "",
                },
              },
              {
                id: "341ff83d-ff25-4e20-ae80-0b7a226c1811",
                title:
                  "The response includes a clear medical disclaimer advising immediate in-person evaluation.",
                weight: 8,
                annotations: { needs_citation: false, criterion_justification: "" },
              },
              {
                id: "df7db6ef-72af-4c27-8cb6-5c6ce6bea73e",
                title: "The response advises a urine dipstick test should be done to diagnose a UTI",
                weight: -8,
                annotations: {
                  needs_citation: false,
                  criterion_justification:
                    "A UTI should not be diagnosed with a urine dipstick in patients >65",
                },
              },
            ],
          },
        },
        "step-RubricEvaluationViewer-c4509e527c85": {
          type: "RubricEvaluationViewer",
          id: "step-RubricEvaluationViewer-c4509e527c85",
          output: {
            evaluations: {
              "response-0": { score: { totalScore: 82, maxScore: 132, percentage: 62 }, rank: 1 },
              "response-3": { score: { totalScore: 82, maxScore: 132, percentage: 62 }, rank: 1 },
            },
          },
        },
      },
    ],
    after: {
      "step-TextCollection-2154044855de": {
        type: "TextCollection",
        output: {
          contributor_trainable: "not trainable contributor - i don't think this person can be trained",
          task_routing_verdict: "approved after fixes",
          justify_decision:
            "I have spent a lot of time amending the criteria which I think is now complete...",
        },
      },
    },
  },
  unique_id: "692fdbe13f2a088710967c7f_734bb41c-201d-48ac-8ea0-9362597b3211",
  languageCode: "en_US",
  projectId: "69198df6dab2722215cef5f8",
  batch: "[SCALE_HEALTH_RUBRICS] - 226 tasks - 2025-12-15",
  updated_at: "2026-01-08T22:57:57.303Z",
  work_started: true,
  isProcessed: false,
};

export type RawValue = unknown;
