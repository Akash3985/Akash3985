export type Account = {id:string;name:string;initials:string;plan:string;units:number;included:number;overage:number;base:number;rate:number;total:number;invoiced:boolean};
export type Overview = {month:string;accounts:Account[];daily:{day:number;units:number}[];units:number;revenue:number;overages:number;active:number};
export type Invoice = {id:string;account:string;month:string;total:number;units:number;status:string;createdAt:string};
export type Audit = {id:number;action:string;detail:string;createdAt:string};
