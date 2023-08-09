import { Component, OnInit, AfterViewInit, OnDestroy, Injector } from '@angular/core';
import { HistoryService } from '../../../../_api/index';
import { Validators } from '@angular/forms';
import { ExcelService } from '../../../../common/excel.service';
import { BaseComponent } from '../../../../common/commonComponent';
import { AuthIdentityService,HttpService,ToastrService } from '../../../../_services';
import * as moment from 'moment'; // Momentjs
declare var $;
// tslint:disable-next-line:class-name
interface listData {
  id: string;
  description: string;
  amount: string;
  balance: string;
  time: string;
  remark: string;
  type: string;
  mtype: string;
  status: string;
  mid: string;
}

// tslint:disable-next-line:class-name
class listDataObj implements listData {
  id: string;
  description: string;
  amount: string;
  balance: string;
  time: string;
  remark: string;
  type: string;
  mtype: string;
  status: string;
  mid: string;
}

@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [HistoryService]
})

export class ListComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
  title = 'Account Statement';
  role:String;
  breadcrumb: any = [{ title: 'Account Statement', url: '/' }, { title: 'List', url: '/' }];

  page = { start: 1, end: 5 };
  user: any;
  uid = '';
  aList: listData[] = [];
  cItem: listData;
  isEmpty = false;
  isLoading = false;
  dataTableId = 'DataTables_account_statement';
  userName: string;
  // total: string;
  lastMonth: string;
  lastMonthUrl: string;
  public filter: any = {};
  fType: string;

  changeType: boolean = false;
  type: string = '';

  // page: number = 1;
  perPage: number = 10;
  total: number;
  totalPages: number;

  private isFirstLoad: boolean = false;
  isLoadMore = true;

  public notscrolly: boolean = true;
  public notEmptyPost: boolean = true;
  public pageNo: number = 1;
  totalCount: string = '0';
  loadCount: string = '0';
  loadMore: number;
  tblChange :boolean = true;

  constructor(
    inj: Injector,
    private service: HistoryService,
    private http: HttpService,
    private excelSheet: ExcelService,
  ) {
    super(inj);
    // this.page = 1;
    this.uid = this.activatedRoute.snapshot.params.uid;

    const auth = new AuthIdentityService();
    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
    }
  }

  ngOnInit() {
    this.spinner.show();
    this.createForm();
    this.applyFilters();
  }

  ngAfterViewInit() {
  }

  onScroll() {
    if (this.notEmptyPost && this.isLoadMore && this.notscrolly && this.loadMore == 1) {
      this.notscrolly = false;
      this.pageNo++;
      this.applyFilters();
    }
  }

  ngOnDestroy() {
    window.localStorage.removeItem(this.dataTableId);
  }

  mudouPagina(event) {
    this.page = event.valor;
    this.applyFilters()
  }

  applyFilters() {
    this.changeType = false;
    const data = this.frm.value; data.ftype = this.fType;
    data.page = this.pageNo;
    var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted}
   console.log('Inside applyFilters of account component value of data1:');
    this.service.accountStatement(this.uid, data1).subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {
    if (res.status !== undefined && res.status === 1) {
      this.spinner.hide();
      // $('#DataTables_account_statement').dataTable().fnDestroy();
      if (res.error) {
        this.toster.error(res.error.message);
      }

      if (res.userName !== undefined) {
        
        const data=this.http.stringDecryption(res.userName);
        this.role=this.http.stringDecryption(res.rolename);
        console.log('Inside applyFilters of account component value of this.role:' + JSON.stringify(this.role));
        this.title = 'Account Statement for ' + data;
      }
      // if ( this.tblChange && res.tbl === 2) {
      //   this.tblChange = false;
      //   this.pageNo++;
      // }
      if (res.lastMonth !== undefined && res.lastMonthUrl !== undefined) {
        this.lastMonth = this.http.stringDecryption(res.lastMonth);
        this.lastMonthUrl = this.http.stringDecryption(res.lastMonthUrl);
      }

      if (res.data !== undefined) {
        const data: listData[] = [];
        
        this.loadCount = this.http.stringDecryption(res.loadCount);;
        this.totalCount = this.http.stringDecryption(res.count);
        this.loadMore = this.http.stringDecryption(res.loadMore);

        if(this.changeType == true){ this.aList = [];}

        if (res.data.length > 0) {    
          const items = this.http.stringDecryption(res.data);
          for (const item of items) {
            this.isEmpty = false;
            const cData: listData = new listDataObj();

            cData.id = item.id;
            cData.description = item.description;
            cData.amount = item.amount;
            cData.balance = item.balance;
            cData.time = item.updated_on;
            cData.remark = item.remark;
            cData.type = item.type;
            cData.mtype = item.mtype;
            cData.status = item.status;
            cData.mid = item.mid;
            // data.push(cData);
            this.aList.push(cData);
          }
          //console.log('Inside submitForm account statement value of this.aList is:'+ JSON.stringify(this.aList));
        } else {
          this.isEmpty = true;
        }
      }
      this.notscrolly = true;
    }
    if (!this.isFirstLoad) {
      this.isFirstLoad = true;
      this.spinner.hide();
    }
  }

  createForm() {
    this.frm = this.formBuilder.group({
      type: ['', Validators.required],
      start: ['', Validators.required],
      end: ['', Validators.required],
    });
  }

  submitForm(fType = null) {
    this.fType = fType;
    this.pageNo = 1;

    if (fType != null) {
      this.spinner.show();
      this.changeType = true;
      const data = this.frm.value; data.ftype = fType;
      data.page = this.pageNo;
      console.log('Inside submitForm account statement value of data is:'+ JSON.stringify(data));
      var encrypted= this.http.stringEncryption(data); 
   const data1= {data2:encrypted}
      this.service.accountStatement(this.uid, data1).subscribe((res) => this.onSearch(res));
    } else {
      if (this.frm.valid) {
        this.spinner.show();
        this.changeType = true;
        const data = this.frm.value;
        data.page = this.pageNo;
        var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted}
        this.service.accountStatement(this.uid, data1).subscribe((res) => this.onSearch(res));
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
      DESCRIPTION: '',
      CREDIT: '',
      DEBIT: '',
      BALANCE: '',
      DATE_TIME: '',
      REMARK: ''
    };
    tmpData.push(tmp);
    this.aList.forEach((item, index) => {
      const credit = parseFloat(item.amount) > 0 ? item.amount : '0.00';
      const debit = parseFloat(item.amount) < 0 ? item.amount : '0.00';
      const i = (index + 1).toString();
      tmp = {
        NO: i,
        DESCRIPTION: item.description,
        CREDIT: credit,
        DEBIT: debit,
        BALANCE: item.balance,
        DATE_TIME: item.time,
        REMARK: item.remark
      };
      tmpData.push(tmp);
    });
    this.excelSheet.exportAsExcelFile(tmpData, 'accountstatment');
  }

  get frmType() { return this.frm.get('type'); }
  get frmStart() { return this.frm.get('start'); }
  get frmEnd() { return this.frm.get('end'); }

  filters(search: string) {
    this.fType = search;
    this.filter.isFirst = 0;
    switch (search) {
      case 'today':
        this.filter.start_date = moment().format('YYYY-MM-DD');
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case 'yesterday':
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(1, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case 'week':
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(7, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case 'month':
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(30, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
      case '3_month':
        this.filter.end_date = moment().format('YYYY-MM-DD');
        this.filter.start_date = moment().subtract(90, 'd').format('YYYY-MM-DD');
        this.setInputDate(this.filter.start_date, this.filter.end_date);
        break;
    }
    // this.filterChanged.emit(this.filter);
  }

  setInputDate(sDate: Date, eDate: Date) {
    const data = { 'start': sDate, 'end': eDate }
    this.frm.patchValue(data);
    this.submitForm(this.fType);
  }
}

