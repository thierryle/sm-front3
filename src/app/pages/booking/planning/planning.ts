import {Component, inject} from '@angular/core';
import {DanceClassWithTeachersDto, EventWithTeachersDto, SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {ActivatedRoute, RouterLink} from "@angular/router";
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {CardModule} from "primeng/card";
import {DanceClassPlanning} from "@/pages/common/dance-class/dance-class-planning/dance-class-planning";
import {UserPrincipal} from "@/security/user-principal";
import {TabInfo} from "@/services/referentiel-service";

@Component({
    selector: 'app-planning',
    imports: [
        EventPlanning,
        Tab,
        TabList,
        TabPanel,
        TabPanels,
        Tabs,
        CardModule,
        DanceClassPlanning,
        RouterLink
    ],
    templateUrl: './planning.html',
    standalone: true,
    styleUrl: './planning.scss'
})
export class Planning {
    route = inject(ActivatedRoute);
    school: SchoolWithPricesAndClosedDatesDto = this.route.parent!.snapshot.data['school'];
    events: Array<EventWithTeachersDto> = this.route.snapshot.data['events'];
    danceClasses: Array<DanceClassWithTeachersDto> = this.route.snapshot.data['danceClasses'];
    nbDaysLeft: number = this.route.snapshot.data['nbDaysLeft'];
    user: UserPrincipal | null = this.route.parent!.snapshot.data['user'];
    hasRegistrationOnlyPrices: boolean = this.school!.prices?.some(price => price.subscriptionType === 'REGISTRATION_ONLY') || false;

    tabsInfos: TabInfo[] = [];

    constructor() {
        if (this.danceClasses && this.danceClasses.length > 0) {
            this.tabsInfos.push({
                code: 'CLASS',
                title: 'Cours réguliers',
                index: 0
            });
        }
        if (this.events && this.events.length > 0) {
            this.tabsInfos.push({
                code: 'EVENT',
                title: 'Evénements',
                index: this.tabsInfos.length
            });
        }
    }
}
