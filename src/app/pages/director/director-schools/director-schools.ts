import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {EditSchool} from "@/pages/common/school/edit-school/edit-school";
import {Subject} from "rxjs";
import {EditTab, SIZE_MD} from "@/services/referentiel-service";
import {HeaderSchool} from "@/pages/common/school/header-school/header-school";
import {Footer} from "@/pages/common/footer/footer";
import {SchoolControllerService, SchoolDetailDto, SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {ConfirmationService, MessageService} from "primeng/api";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {Toast} from "primeng/toast";
import {ConfirmDialog} from "primeng/confirmdialog";
import {SchoolStats} from "@/pages/common/school/school-stats/school-stats";

@Component({
    selector: 'app-director-schools',
    imports: [
        Button,
        TableModule,
        Toast,
        ConfirmDialog
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './director-schools.html',
    styleUrl: './director-schools.scss',
    standalone: true
})
export class DirectorSchools {
    route = inject(ActivatedRoute);
    schoolControllerService = inject(SchoolControllerService);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);

    schools: Array<SchoolDetailDto> = this.route.snapshot.data['schools'];

    onEditSchool(school: SchoolDetailDto) {
        this.schoolControllerService.findSchoolById(school.id!).subscribe((result: SchoolWithPricesAndClosedDatesDto) => {
            const schoolDialogRef: DynamicDialogRef | null = this.dialogService.open(EditSchool, {
                data: {
                    object: signal<SchoolWithPricesAndClosedDatesDto | undefined>(result),
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false),
                    tab: signal<EditTab>(EditTab.Infos),
                    role: signal<string>('DIRECTOR')
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    header: HeaderSchool,
                    footer: Footer
                }
            });

            schoolDialogRef?.onClose.subscribe((updated: boolean) => {
                if (updated) {
                    this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                    this.schoolControllerService.findSchoolsAsRole('DIRECTOR').subscribe(updated => {
                        this.schools = updated;
                    });
                }
            });
        });
    }

    onSchoolStats(school: SchoolDetailDto) {
        this.dialogService.open(SchoolStats, {
            header: `Statistiques de l'école ${school.name}`,
            data: {
                object: signal<SchoolDetailDto>(school)
            },
            focusOnShow: false,
            width: SIZE_MD,
            closable: true
        });
    }
}
