import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateQuestionRequest } from './types/create-question-request';
import type { CreateQuestionResponse } from './types/create-question-response';
import type { GetRoomQuestionsResponse } from './types/get-room-questions-response';

//passando o room id por param para ter acesso a ele em toda funcao, com o objetivo de usar o invalidateQueries
export function useCreateQuestion(roomId: string) {
  const queryClient = useQueryClient();

  //Mutation sempre que for criação, edição ou remoção CUD
  return useMutation({
    mutationFn: async (data: CreateQuestionRequest) => {
      const response = await fetch(
        `http://localhost:3333/rooms/${roomId}/questions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        }
      );

      const result: CreateQuestionResponse = await response.json();

      return result;
    },

    //Executa no momento que for feita a chamada pra API
    onMutate({ question }) {
      const questions = queryClient.getQueryData<GetRoomQuestionsResponse>([
        'get-questions',
        roomId,
      ]);

      //se tiver algo denteo de questions
      const questionsArray = questions ?? [];

      const newQuestion = {
        id: crypto.randomUUID(),
        question,
        answer: null,
        createdAt: new Date().toISOString(),
        isGeneratingAnswer: true,
      };

      //me permite atualizar o valor de outra query com um novo valor
      queryClient.setQueryData<GetRoomQuestionsResponse>(
        ['get-questions', roomId],
        //criando essa question no topo, e dps chamando todas as outras ja registradas
        [newQuestion, ...questionsArray]
      );

      return { newQuestion, questions };
    },

    onSuccess(data, _variables, context) {
      if (context?.questions) {
        queryClient.setQueryData<GetRoomQuestionsResponse>(
          ['get-questions', roomId],
          (questions) => {
            if (!questions) {
              return questions;
            }

            if (!context.newQuestion) {
              return questions;
            }

            return questions.map((question) => {
              if (question.id === context.newQuestion.id) {
                return {
                  ...context.newQuestion,
                  id: data.questionId,
                  answer: data.answer,
                  isGeneratingAnswer: false,
                };
              }

              return question;
            });
          }
        );
      }
    },

    //underscore para dizer q nao preciso delas
    onError(_data, _variables, context) {
      if (context?.questions) {
        queryClient.setQueryData<GetRoomQuestionsResponse>(
          ['get-questions', roomId],
          context.questions
        );
      }
    },

    // onSuccess: () => {
    //   //Vai refazer todas as queries que tem essa chave, nesse casso a query do use-rooms
    //   queryClient.invalidateQueries({ queryKey: ['get-questions', roomId] });
    // },
  });
}
