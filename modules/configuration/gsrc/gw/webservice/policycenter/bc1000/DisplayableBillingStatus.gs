package gw.webservice.policycenter.bc1000

uses gw.pl.currency.MonetaryAmount
uses gw.xml.ws.annotation.WsiExportable

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc1000/DisplayableBillingStatus" )
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class DisplayableBillingStatus {
  private var _Delinquent : boolean as Delinquent
  private var _TotalBilled : MonetaryAmount as TotalBilled
  private var _TotalBilledUnsettled : MonetaryAmount as TotalBilledUnsettled
  private var _PastDue : MonetaryAmount as PastDue
  private var _Unbilled : MonetaryAmount as Unbilled
  private var _BillingMethod : String as BillingMethodCode

  construct() { }

  construct(policyPeriod : PolicyPeriod) {
    Delinquent = policyPeriod.hasActiveDelinquenciesOutOfGracePeriod()
    TotalBilled = policyPeriod.BilledAmount
    TotalBilledUnsettled = policyPeriod.BilledUnsettledAmount
    PastDue = policyPeriod.DelinquentAmount
    Unbilled = policyPeriod.UnbilledAmount
    BillingMethodCode = policyPeriod.BillingMethod.Code
  }
}