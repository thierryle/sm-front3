import {ActionEnum} from "@/services/referentiel-service";

export class EventAction {
    action: ActionEnum;
    nbStudents: number | undefined;
    optionId: number | undefined;

    constructor(action: ActionEnum, nbStudents?: number, optionId?: number) {
        this.action = action;
        this.nbStudents = nbStudents;
        this.optionId = optionId;
    }
}
