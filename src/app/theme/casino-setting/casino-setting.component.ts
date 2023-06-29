import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { SettingService } from 'src/app/_api';
import {AuthIdentityService,HttpService} from '../../_services/index';
import swal from 'sweetalert2';

declare var $;
interface CasinoSetting {
  id: string;
  game_id: string;
  desciption: string;
  max_stack: string;
}

class CasinoSettingObj implements CasinoSetting {
  id: string;
  game_id: string;
  desciption: string;
  max_stack: string;
}


@Component({
  selector: 'app-casino-setting',
  templateUrl: './casino-setting.component.html',
  styleUrls: ['./casino-setting.component.css'],
  providers: [SettingService]
})

export class CasinoSettingComponent implements OnInit, AfterViewInit, OnDestroy {
  frm: FormGroup;
  page = { start: 1, end: 5 };

  aList: CasinoSetting[] = [];
  cItem: CasinoSettingObj;
  keyName: string;
  isEmpty = false;
  isLoading = false;
  dataTableId = 'DataTables_setting_casino';

  title = 'Casino Setting';
  createUrl = '/casino-setting';
  breadcrumb: any = [{ title: 'Casino Setting', url: '/' }];

  constructor(
    private formBuilder: FormBuilder,
    private service: SettingService,
    private http: HttpService,
    private spinner: NgxSpinnerService) { }

  ngOnInit() {
    this.spinner.show();
    this.createForm();
     //console.log('Inside ngOnInit of casino-setting component');
    this.applyFilters();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    window.localStorage.removeItem(this.dataTableId);
  }

  applyFilters() {
    
    this.service.getCasinoSetting().subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {
    if (res.status !== undefined && res.status === 1) {
      const data= this.http.stringDecryption(res.data);
      //console.log('Inside ngOnInit of casino-setting component this.aList:' + JSON.stringify(data));
      if (data !== undefined && data !== undefined) {
        $('#DataTables_setting_casino').dataTable().fnDestroy();
        const items = data;
        const data1: CasinoSetting[] = [];

        if (items.length > 0) {
          this.aList = [];
          for (const item of items) {
            const cData: CasinoSetting = new CasinoSettingObj();
            cData.id = item.id;
            cData.game_id = item.game_id;
            cData.desciption = item.product + ' -> ' + item.name;
            cData.max_stack = item.max_stack;

            data1.push(cData);
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data1;
        this.page.end = this.page.end + items.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
    }
    this.spinner.hide();
  }

  updateSetting(item) {
    this.frm.reset();
    $('.clear-settlement').modal('show');
    $('body').removeClass('modal-open');

    this.keyName = item.desciption;
//console.log('Inside updateSetting value of item:' + JSON.stringify(item));
    this.frm.patchValue({
      maxstack: item.max_stack,
      id: item.id
    });

  }

  createForm() {
    this.frm = this.formBuilder.group({
      maxstack: ['', Validators.required],
      id: [''],
    });
  }

  submitForm() {
    if (this.frm.valid) {
      const data = this.frm.value;
      var encrypted= this.http.stringEncryption(data);
      const data1= {data2:encrypted};
      this.service.updateCasinoSetting(data).subscribe((res) => this.onSubmit(res));
    }
  }

  onSubmit(res) {
    console.log(res)
    if (res.status === 1) {
      $('.clear-settlement').modal('hide');
      $('body').removeClass('modal-open');
      this.applyFilters();
    }
  }

  loadScript() {
    // tslint:disable-next-line:only-arrow-functions
    $(document).ready(function () {
      $('#DataTables_setting_casino').DataTable({
        "scrollX": true,
        "destroy": true,
        "retrieve": true,
        "stateSave": true,
        "language": {
          "paginate": {
            "previous": "<i class='mdi mdi-chevron-left'>",
            "next": "<i class='mdi mdi-chevron-right'>"
          }
        },
        "drawCallback": function drawCallback() {
          $('.dataTables_paginate > .pagination').addClass('pagination-rounded');
        }
      }); // Complex headers with column visibility Datatable
    });

  }

  get frmValue() { return this.frm.get('maxstack'); }

}

