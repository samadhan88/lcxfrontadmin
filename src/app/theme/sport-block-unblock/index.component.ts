import {AfterViewInit, Component, OnDestroy, OnInit, Injector} from '@angular/core';
import {DashboardService,UserDataService} from '../../_api';
import {BaseComponent} from '../../common/commonComponent';
import {HttpService} from '../../_services';
import swal from "sweetalert2";
declare var $;

@Component({
    selector: 'app-home',
    templateUrl: './index.component.html',
    styleUrls: ['./index.component.css'],
    providers: [DashboardService,UserDataService]
})

export class SportBlockUnblockComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
    title = 'Sport Block Unblock';
    breadcrumb: any = [{title: 'Sport Block Unblock', url: '/'}];
    page = {start: 1, end: 5};
    uid = '';
    isEmpty = false;
    isLoading = false;
    dataTableId = 'DataTables_1';
    aList = [];

    constructor(
        inj: Injector,
        private service: DashboardService,
        private service4:UserDataService,
        private http: HttpService,
    ) {
        super(inj);
    }

    ngOnInit() {
        this.spinner.show();
        this.getUserData()
    }

    ngAfterViewInit() {
    }

    ngOnDestroy() {
    }

    applyFilters() {
        this.service.getListByUser(this.uid).subscribe((res) => this.onSuccess(res));
    }

    async getUserData() {
        await this.service4.getUserData().subscribe(
            // tslint:disable-next-line:no-shadowed-variable
            (data) => {
                this.onSuccessUserData(data);
            },
            error => {
                // this.toaster.error('Error in Get User Data Api !!', 'Something want wrong..!');
            });
    }
    onSuccessUserData(response) {
        if (response.status !== undefined) {
            if (response.status === 1) {
                const data= this.http.stringDecryption(response.data);           
              this.uid = data.uid;
              this.applyFilters();
            }
        }
    }

    onSuccess(res) {
        this.spinner.hide();
        if (res.status !== undefined && res.status === 1) {
            $('#DataTables_1').dataTable().fnDestroy();
            if (res.userData !== undefined) {
                this.title = 'Sport Block Unblock for ' + res.userData.name;
            }
            if (res.data !== undefined) {
                if (res.data.length > 0) {
                    this.aList = res.data;
                } else {
                    this.isEmpty = true;
                }
                console.log('Inside onSuccess SportBlockUnblockComponent value of this.aList:' + JSON.stringify(this.aList));
                this.loadScript();
            }
        }
    }

    doSportBlock(sid, status) {
        let statustxt = 'block';
        if (status) {
            statustxt = 'unblock';
        }
        swal.fire({
            title: 'Are you sure to want ' + statustxt + ' ?',
            // text: 'Are you sure to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'green',
            cancelButtonColor: 'red',
            confirmButtonText: 'confirm'
        }).then((result) => {
            if (result.value) {
                this.service.doSportBlockByUser(this.uid, sid).subscribe((res) => this.onSuccessSportBlock(res));
            }
        });
    }

    onSuccessSportBlock(res) {
        if (res.status === 1) {
            this.applyFilters();
        }
    }
    loadScript() {
        // tslint:disable-next-line:only-arrow-functions
        $(document).ready(function() {
            $('#DataTables_1').DataTable({
                'scrollX': true,
                'destroy': true,
                'retrieve': true,
                'stateSave': true,
                'language': {
                    'paginate': {
                        'previous': '<i class=\'mdi mdi-chevron-left\'>',
                        'next': '<i class=\'mdi mdi-chevron-right\'>'
                    }
                },
                'drawCallback': function drawCallback() {
                    $('.dataTables_paginate > .pagination').addClass('pagination-rounded');
                }
            }); // Complex headers with column visibility Datatable
        });

    }

    getLastChar(id: any) {
        return id.substr(id.length - 6);
    }

}
