import {Component, effect, inject, input, linkedSignal} from '@angular/core';
import {Button} from "primeng/button";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {Select} from "primeng/select";
import {Toolbar} from "primeng/toolbar";
import {SchoolWithPricesDto} from "../../../../../projects/sm-swagger-client/src";
import {PersonControllerService, PrivateSessionControllerService, PrivateSessionDto} from "sm-swagger-client";
import {FormsModule} from "@angular/forms";
import {AnnualPlanning} from "@/pages/common/dance-class/annual-planning/annual-planning";
import {Card} from "primeng/card";
import {DanceClassPlanning} from "@/pages/common/dance-class/dance-class-planning/dance-class-planning";
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {Pack} from "@/pages/common/pack/pack";
import {PersonPipe} from "@/pipes/person-pipe";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {PrivateSessionPlanning} from "@/pages/common/private-session/private-session-planning/private-session-planning";

@Component({
    selector: 'app-private-sessions',
    imports: [
        Select,
        Toolbar,
        FormsModule,
        AnnualPlanning,
        Card,
        DanceClassPlanning,
        EventPlanning,
        Pack,
        PersonPipe,
        Tab,
        TabList,
        TabPanel,
        TabPanels,
        Tabs,
        PrivateSessionPlanning
    ],
    templateUrl: './private-sessions.html',
    styleUrl: './private-sessions.scss',
})
export class PrivateSessions {
    privateSessionControllerService = inject(PrivateSessionControllerService);

    // Resolver
    readonly schools = input.required<Array<SchoolWithPricesDto>>();
    selectedSchool = linkedSignal<SchoolWithPricesDto | undefined>(() => this.schools().length > 0 ? this.schools()[0] : undefined);

    privateSession?: PrivateSessionDto;
    tabIndex: string = '0';

    constructor() {
        effect(() => {
            this.privateSessionControllerService.findPrivateSessionsOfTeacherAndSchool(this.selectedSchool()!.id!).subscribe((result: PrivateSessionDto) => {
                this.privateSession = result;
            });
        });
    }

}
