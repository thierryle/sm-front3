import {Component, inject} from '@angular/core';
import {BaseList} from "@/pages/common/base-list";
import {
    PersonControllerService,
    TokenDto,
    VerificationTokenControllerService,
    VerificationTokenDto
} from "sm-swagger-client";
import {ConfirmationService, MessageService} from "primeng/api";
import {Button} from "primeng/button";
import {DatePipe} from "@angular/common";
import {IconField} from "primeng/iconfield";
import {InputIcon} from "primeng/inputicon";
import {InputText} from "primeng/inputtext";
import {Table, TableModule} from "primeng/table";
import {Toast} from "primeng/toast";
import {DialogService} from "primeng/dynamicdialog";
import {ConfirmDialog} from "primeng/confirmdialog";

@Component({
    selector: 'app-verification-token',
    imports: [
        Button,
        DatePipe,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Toast,
        ConfirmDialog
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './verification-token.html',
    styleUrl: './verification-token.scss',
})
export class VerificationToken extends BaseList<VerificationTokenDto> {
    private personControllerService = inject(PersonControllerService);
    private verificationTokenControllerService = inject(VerificationTokenControllerService);

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    onDelete(token: VerificationTokenDto) {
        this.confirmationService.confirm({
            message: `Voulez-vous supprimer le token de ${token.person!.firstName} ${token.person!.lastName} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.verificationTokenControllerService.deleteTokenById(token.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh();
                });
            }
        });
    }

    onValidate(verificationTokenDto: VerificationTokenDto) {
        const tokenDto: TokenDto = {
            token: verificationTokenDto.token
        }
        this.personControllerService.confirmRegistration(tokenDto).subscribe(() => {
            this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'L\'inscription de la personne a été validée'});
            this.refresh();
        });
    }

    private refresh(): void {
        this.verificationTokenControllerService.findVerificationTokens().subscribe(result => {
            this.objects = result;
        })
    }
}
