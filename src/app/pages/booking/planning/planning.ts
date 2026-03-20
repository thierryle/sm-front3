import {Component, inject} from '@angular/core';
import {DanceClassWithTeachersDto, EventWithTeachersDto} from "sm-swagger-client";
import {ActivatedRoute} from "@angular/router";
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {CardModule} from "primeng/card";
import {DanceClassPlanning} from "@/pages/common/dance-class/dance-class-planning/dance-class-planning";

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
        DanceClassPlanning
    ],
    templateUrl: './planning.html',
    standalone: true,
    styleUrl: './planning.scss'
})
export class Planning {
    route = inject(ActivatedRoute);
    events: Array<EventWithTeachersDto> = this.route.snapshot.data['events'];
    danceClasses: Array<DanceClassWithTeachersDto> = this.route.snapshot.data['danceClasses'];
}
