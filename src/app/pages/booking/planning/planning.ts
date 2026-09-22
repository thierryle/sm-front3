import {Component, inject} from '@angular/core';
import {
    DanceClassWithTeachersDto,
    EventWithTeachersDto,
    PriceDto,
    SchoolWithPricesAndClosedDatesDto
} from "sm-swagger-client";
import {ActivatedRoute, RouterLink} from "@angular/router";
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {CardModule} from "primeng/card";
import {DanceClassPlanning} from "@/pages/common/dance-class/dance-class-planning/dance-class-planning";
import {UserPrincipal} from "@/security/user-principal";
import {TabInfo} from "@/services/referentiel-service";
import {AnnualPlanning} from "@/pages/common/dance-class/annual-planning/annual-planning";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;
import {Pack} from "@/pages/common/pack/pack";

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
        AnnualPlanning,
        RouterLink,
        Pack
    ],
    templateUrl: './planning.html',
    standalone: true,
    styleUrl: './planning.scss'
})
export class Planning {
    route = inject(ActivatedRoute);
    school: SchoolWithPricesAndClosedDatesDto = this.route.parent!.snapshot.data['school'];
    user: UserPrincipal | null = this.route.parent!.snapshot.data['user'];

    // Resolvers
    danceClasses: Array<DanceClassWithTeachersDto> = this.route.snapshot.data['danceClasses'];
    events: Array<EventWithTeachersDto> = this.route.snapshot.data['events'];
    nbDaysLeft: number = this.route.snapshot.data['nbDaysLeft'];

    hasRegistrationOnlyPrices: boolean = this.school!.prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.RegistrationOnly) || false;
    tabsInfos: TabInfo[] = [];

    constructor() {
        if (this.danceClasses && this.danceClasses.length > 0) {
            if (this.school.prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.Number || price.subscriptionType === SubscriptionTypeEnum.NumberOnline)) {
                // Cours à l'unité
                this.tabsInfos.push({
                    code: 'CLASS',
                    title: 'Cours à l\'unité',
                    index: 0
                });
            }
            if (this.school.prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.Annual)) {
                // Cours à l'année
                this.tabsInfos.push({
                    code: 'ANNUAL',
                    title: 'Cours à l\'année',
                    index: this.tabsInfos.length
                });
            }
        }
        if (this.events && this.events.length > 0) {
            // Evénements
            this.tabsInfos.push({
                code: 'EVENT',
                title: 'Evénements',
                index: this.tabsInfos.length
            });
        }
        if (this.school.prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.NumberPrivate)) {
            // Packs
            this.tabsInfos.push({
                code: 'PACK',
                title: 'Packs',
                index: this.tabsInfos.length
            });
        }
    }
}
