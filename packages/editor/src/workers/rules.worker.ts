import {
  createRulesChecker,
  type RulesRequest,
  type RulesResponse,
} from "@kvadratura/rules";

type WorkerScope = {
  onmessage: ((event: MessageEvent<RulesRequest>) => void) | null;
  postMessage: (message: RulesResponse) => void;
};

const scope = self as unknown as WorkerScope;
const check = createRulesChecker();

scope.onmessage = (event) => scope.postMessage(check(event.data));
