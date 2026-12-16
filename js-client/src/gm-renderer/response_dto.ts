import type { AuxOperationCodes } from "./consts.js";

export interface ResponseDtoBase {
	messageType: AuxOperationCodes;
}

export interface PinStateChangeResponseDto extends ResponseDtoBase {
	messageType: AuxOperationCodes.OP_PIN_STATE_CHANGE;
	pin: number;
	state: boolean;
}

export interface PongResponseDto extends ResponseDtoBase {
	messageType: AuxOperationCodes.OP_PONG;
	text: string;
}

export type ResponseDtoType = PinStateChangeResponseDto | PongResponseDto;
