package edge.capabilities.account.plugin

uses edge.PlatformSupport.Bundle
uses edge.capabilities.helpers.AccountUtil
uses edge.di.annotations.ForAllGwNodes

class DefaultAccountPlugin implements IAccountPlugin  {

  @ForAllGwNodes
  construct() {
  }

  override function accountExists(accountNumber: String): Boolean {
    return AccountUtil.accountExists(accountNumber)
  }

  override function updateInvoiceDeliveryMethod(account: Account, newMethod: String): Boolean {
    if (newMethod == null || ((!(newMethod.equalsIgnoreCase("mail"))) && (!(newMethod.equalsIgnoreCase("paperless"))))){
      return false
    }
    Bundle.transaction(\bundle -> {
      bundle.add(account)
      account.InvoiceDeliveryType = newMethod == "paperless" ? InvoiceDeliveryMethod.TC_EMAIL : InvoiceDeliveryMethod.TC_MAIL;
    })
    return true
  }
}
