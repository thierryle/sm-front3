import {Component, computed, inject, WritableSignal} from '@angular/core';
import {Avatar} from "primeng/avatar";
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {PersonDetailDto} from "sm-swagger-client";
import {Toolbar} from "primeng/toolbar";
import {Button} from "primeng/button";
import {EditTab} from "@/services/referentiel-service";

@Component({
    selector: 'app-header-person',
    imports: [
        Avatar,
        Toolbar,
        Button
    ],
    templateUrl: './header-person.html',
    standalone: true,
    styleUrl: './header-person.scss'
})
export class HeaderPerson {
    dialogConfig = inject(DynamicDialogConfig);

    editTab: typeof EditTab = EditTab;

    tab: WritableSignal<EditTab> = this.dialogConfig.data.tab;
    person: WritableSignal<PersonDetailDto | undefined> = this.dialogConfig.data.object;
    imageData = computed(() => this.person()?.thumbnail ? 'data:image/png;base64,' + this.person()!.thumbnail!.data : undefined);
    initials = computed(() => (this.person()?.firstName?.at(0) || '') + (this.person()?.lastName?.at(0) || ''));
    completeName = computed(() => (this.person()?.firstName || '') + ' ' + (this.person()?.lastName) || '');

    onTabSelect(tab: EditTab) {
        this.tab.set(tab);
    }
}
