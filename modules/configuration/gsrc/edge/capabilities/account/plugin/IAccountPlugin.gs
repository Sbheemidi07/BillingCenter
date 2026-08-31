package edge.capabilities.account.plugin

interface IAccountPlugin {

  function accountExists(accountNumber: String): Boolean

  /**
   * Updates invoice delivery method for given account, assuming the user has proper access rights
   *
   * @param account - account for which change should be applied
   * @param newMethod - new delivery method
   * @return true when change was successful
   */
  function updateInvoiceDeliveryMethod(account: Account, newMethod: String): Boolean
}
