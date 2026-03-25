import {Component, OnInit, AfterViewInit, OnDestroy, Injector} from '@angular/core';
import {HistoryService} from '../../../../_api/index';
import {AuthIdentityService,HttpService} from '../../../../_services';
import {BaseComponent} from '../../../../common/commonComponent';
import {Validators} from '@angular/forms';
import {ExcelService} from '../../../../common/excel.service';
import * as moment from 'moment'; // Momentjs
declare var $;
// tslint:disable-next-line:class-name
interface listData {
  id: string;
  time: string;
  description: string;
  marketId: string;
  pl: string;
  comm: string;
  mtype: string;
}

// tslint:disable-next-line:class-name
class listDataObj implements listData {
  id: string;
  time: string;
  description: string;
  marketId: string;
  pl: string;
  comm: string;
  mtype: string;
}

@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [HistoryService]
})

export class ListMarketDetailComponent extends  BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  title = 'Casino Profit Loss';
  breadcrumb: any = [{title: 'Casino Profit Loss', url: '/' }, {title: 'List', url: '/' }];
  page = { start: 1, end: 5 };
  user: any;
  uid = '';
  sid: string;
  eid: string;
  aList: listData[] = [];
  aListTotal: any;
  cItem: listData;
  isEmpty = false;
  isDefault = true;
  isLoading = false;
  dataTableId = 'DataTables_casino_pl_market';
  public filter: any ={};
  fType :string ='';
  constructor(
      inj: Injector,
      private service: HistoryService,
      private http: HttpService,
      private excelSheet: ExcelService
  ) {
    super(inj);
    this.uid = this.activatedRoute.snapshot.params.uid;
    this.sid = this.activatedRoute.snapshot.params.sid;
    this.eid = this.activatedRoute.snapshot.params.eid;

    const auth = new AuthIdentityService();
    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
    }
  }

  ngOnInit() {
    // this.spinner.show();
    this.createForm();
    this.filters('week')
    // this.applyFilters();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    window.localStorage.removeItem(this.dataTableId);
  }

  applyFilters() {
    const data = {sid: this.sid, eid: this.eid}; this.isDefault = false;
    this.service.profitLossMarket(this.uid, data).subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {

    if (res.status !== undefined && res.status === 1) {
      $('#DataTables_casino_pl_market').dataTable().fnDestroy();
      if ( res.userName !== undefined ) {
        const userName = this.http.stringDecryption(res.userName);
        this.title = 'Casino Profit Loss for ' + userName;
      }
      if (res.data !== undefined) {
        
        const data: listData[] = [];

        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          this.aList = [];
          for (const item of items) {
            const cData: listData = new listDataObj();

            cData.id = item.id;
            cData.time = item.time;
            cData.description = item.description;
            cData.marketId = item.mid;
            cData.pl = item.pl;
            cData.comm = item.comm;
            cData.mtype = 'casino';
            data.push(cData);
          }
        } else {
          this.isEmpty = true;
        }
        if (res.total) {
          this.aListTotal = res.total;
        }
        this.aList = data;
        console.log('Inside onSuccess value of this.aList:' + JSON.stringify(this.aList));
        this.page.end = this.page.end + res.data.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.initDataTables('DataTables_casino_pl_market');

      }
    }
    this.spinner.hide();
  }

  createForm() {
    this.frm = this.formBuilder.group({
      start: ['', Validators.required],
      end: ['', Validators.required],
      sid: [this.sid],
      eid: [this.eid],
    });
  }

  submitForm(fType = null) {
    this.isDefault = false;
    if ( fType != null ) {
      this.spinner.show();
      const data = this.frm.value; data.ftype = fType;
      console.log('Inside submitForm value of data:' + JSON.stringify(data));
      var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted}
      this.service.profitLossMarket(this.uid, data1).subscribe((res) => this.onSearch(res));
    } else {
      if (this.frm.valid) {
        this.spinner.show();
        const data = this.frm.value;
        console.log('Inside submitForm value of data:' + JSON.stringify(data));
        var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted};
        this.service.profitLossMarket(this.uid, data1).subscribe((res) => this.onSearch(res));
      }
    }
  }

  onSearch(res) {
    if (res.status === 1) {
      // this.frm.reset();
      this.onSuccess(res);
    }
  }

  excelDownload() {
    const tmpData = [];
    let tmp = {
      NO: '',
      TIME: '',
      DESCRIPTION: '',
      PROFIT_LOSS: '',
      COMM: ''
    };
    tmpData.push(tmp);
    this.aList.forEach((item, index) => {
      const pl = parseFloat(item.pl) !== 0 ? item.pl : '0.0';
      const comm = parseFloat(item.comm) !== 0 ? item.comm : '0.0';
      const i = (index + 1).toString();
      tmp = {
        NO: i,
        TIME: item.time,
        DESCRIPTION: item.description,
        PROFIT_LOSS: pl,
        COMM: comm
      };
      tmpData.push(tmp);
    });
    this.excelSheet.exportAsExcelFile(tmpData, 'profit-loss');
  }

  get frmStart() { return this.frm.get('start'); }
  get frmEnd() { return this.frm.get('end'); }

  filters(search: string) {
    this.fType = search;
    this.filter.isFirst = 0;
    switch (search) {
      case 'today' :
        this.filter.start_date = moment().format('YYYY-MM-DD');
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case 'yesterday' :
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(1, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case 'week' :
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(7, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case 'month' :
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(30, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case '3_month' :
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(90, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
    }
    // this.filterChanged.emit(this.filter);
  }

  setInputDate(sDate: Date, eDate: Date) {
      const data={'start': sDate ,'end' : eDate}
      this.frm.patchValue(data);
      this.submitForm(this.fType);
  }
}

