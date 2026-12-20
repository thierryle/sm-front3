import {Component, computed, effect, inject, input, linkedSignal} from '@angular/core';
import {Select} from "primeng/select";
import {Toolbar} from "primeng/toolbar";
import {
    PrivateSessionClassControllerService,
    PrivateSessionClassDto,
    PrivateSessionClassInstanceControllerService,
    PrivateSessionClassInstanceDto,
    PrivateSessionControllerService,
    PrivateSessionDto,
    SchoolWithPricesDto
} from "sm-swagger-client";
import {FormsModule} from "@angular/forms";
import {Card} from "primeng/card";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {PrivateSessionPlanning} from "@/pages/common/private-session/private-session-planning/private-session-planning";
import {
    PrivateSessionConfiguration
} from "@/pages/common/private-session/private-session-configuration/private-session-configuration";

@Component({
    selector: 'app-private-sessions',
    imports: [
        Select,
        Toolbar,
        FormsModule,
        Card,
        Tab,
        TabList,
        TabPanel,
        TabPanels,
        Tabs,
        PrivateSessionPlanning,
        PrivateSessionConfiguration
    ],
    templateUrl: './private-sessions.html',
    styleUrl: './private-sessions.scss',
})
export class PrivateSessions {
    private privateSessionControllerService = inject(PrivateSessionControllerService);
    private privateSessionClassControllerService = inject(PrivateSessionClassControllerService);
    private privateSessionClassInstanceControllerService = inject(PrivateSessionClassInstanceControllerService);

    // Resolvers
    schools = input.required<Array<SchoolWithPricesDto>>();
    privateSessionsInput = input.required<Array<PrivateSessionDto>>({alias: 'privateSessions'});
    privateSessions = linkedSignal(() => this.privateSessionsInput());

    privateSessionClassesInput = input.required<Array<PrivateSessionClassDto>>({alias: 'privateSessionClasses'});
    privateSessionClasses = linkedSignal(() => this.privateSessionClassesInput());
    selectedPrivateSessionClasses = computed(() => this.selectedPrivateSession() ? this.privateSessionClasses().filter(privateSessionClass => privateSessionClass.privateSession!.id === this.selectedPrivateSession()!.id) : []);

    privateSessionClassInstancesInput = input.required<Array<PrivateSessionClassInstanceDto>>({alias: 'privateSessionClassInstances'});
    privateSessionClassInstances = linkedSignal(() => this.privateSessionClassInstancesInput());
    selectedPrivateSessionClassInstances = computed(() => this.selectedPrivateSession() ? this.privateSessionClassInstances().filter(privateSessionClassInstance => privateSessionClassInstance.privateSessionClass!.privateSession!.id === this.selectedPrivateSession()!.id) : []);

    selectedSchool = linkedSignal<SchoolWithPricesDto | undefined>(() => this.schools().length > 0 ? this.schools()[0] : undefined);
    selectedPrivateSession = computed(() => this.selectedSchool() ? this.privateSessions().find(session => session.school!.id === this.selectedSchool()!.id) : undefined);

    tabIndex: string = '0';

    constructor() {
        effect(() => {
            if (this.selectedPrivateSession()) {
                this.tabIndex = '0';
            } else {
                this.tabIndex = '1';
            }
        });
    }

    refresh() {
        this.privateSessionControllerService.findPrivateSessionsOfTeacher().subscribe((result: Array<PrivateSessionDto>)=> {
            this.privateSessions.set(result);
        });
        this.privateSessionClassControllerService.findPrivateSessionClassesByTeacher().subscribe((result: Array<PrivateSessionClassDto>) => {
            this.privateSessionClasses.set(result);
        });
        this.privateSessionClassInstanceControllerService.findPrivateSessionClassInstances().subscribe((result: Array<PrivateSessionClassInstanceDto>) => {
            this.privateSessionClassInstances.set(result);
        });
    }
}
