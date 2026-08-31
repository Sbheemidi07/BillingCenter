package gw.suites

uses gw.api.test.BCUnitTestClassBase
uses gw.api.test.SuiteBuilder
uses junit.framework.Test

@Export
class ManagedS3OutboundConfigUnitSuite {
  public static final var NAME : String = "BCManagedS3OutboundConfigUnitSuite"

  public static function suite() : Test {
    return new SuiteBuilder(BCUnitTestClassBase)
        .withSuiteName(NAME)
        .build()
  }
}