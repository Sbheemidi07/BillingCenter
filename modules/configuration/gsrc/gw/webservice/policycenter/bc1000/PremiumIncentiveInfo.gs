package gw.webservice.policycenter.bc1000

uses gw.pl.currency.MonetaryAmount
uses gw.xml.ws.annotation.WsiExportable

uses java.math.BigDecimal

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc1000/PremiumIncentiveInfo" )
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class PremiumIncentiveInfo {
  var _bonusPercentage : BigDecimal         as BonusPercentage
  var _threshold       : MonetaryAmount     as Threshold

  construct() {}

  construct(premiumIncentive : PremiumIncentive) {
    this.BonusPercentage = premiumIncentive.BonusPercentage
    this.Threshold       = premiumIncentive.Threshold
  }

}