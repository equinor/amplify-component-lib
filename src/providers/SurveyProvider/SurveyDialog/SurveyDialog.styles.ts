import { spacings } from 'src/atoms/style';

import styled from 'styled-components';

export const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${spacings.large};
`;

export const QuestionHeader = styled.div`
  display: flex;
  flex-direction: column;
`;
