package gw.transaction

uses gw.api.locale.DisplayKey
uses gw.api.util.DisplayableException

@Export
enhancement FundsTransferEnhancement : entity.FundsTransfer {

  property get TargetAccount() : Account {
    return this.TargetUnapplied.Account
  }

  property set TargetAccount(account : Account) {
    if (account == null) {
      this.TargetUnapplied = null
      return
    }

    final var accountCurrency = account.Currency
    final var thisCurrency = this.Currency

    if (accountCurrency != thisCurrency) {
      if (account.ListBill) {
        this.TargetUnapplied = null
        throw new DisplayableException(DisplayKey.get("Web.NewFundsTransferWizard.Error.ListBillCurrencyNotMatched"))
      }
      if (accountCurrency != null and thisCurrency != null) {
        this.TargetUnapplied = account.DefaultUnappliedFund
        return
      }
    }

    if (this.TargetUnapplied == null || this.TargetUnapplied.Account != account) {
      this.TargetUnapplied = account.DefaultUnappliedFund
    }
  }

  /**
   * Gets the target producer associated with this funds transfer
   * @return Producer target associated with this funds transfer
   */
  property get TargetProducerOfCurrency() : Producer {
    return this.TargetProducer
  }

  /**
   * Find and get the target producer splinter of the source producer currency, if present.
   */
  property set TargetProducerOfCurrency(producer : Producer) {
    if (producer != null and producer.Currency != this.Currency){
      this.TargetProducer = producer.findProducerForCurrency(this.Currency)
      return
    }
    this.TargetProducer = producer
  }
}
