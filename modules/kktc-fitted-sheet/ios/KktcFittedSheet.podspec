Pod::Spec.new do |s|
  s.name = 'KktcFittedSheet'
  s.version = '1.0.0'
  s.summary = 'Local FittedSheets presentation bridge for Tmart forms'
  s.description = s.summary
  s.license = { :type => 'Proprietary' }
  s.author = 'Tmart'
  s.homepage = 'https://docs.expo.dev/modules/'
  # Autolinking installs this local development pod by path; no source checkout is used.
  s.source = { :git => '' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.source_files = '**/*.{h,mm,swift}'
  s.public_header_files = '**/*.h'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.dependency 'ExpoModulesCore'
  s.dependency 'React-RCTFabric'
  s.dependency 'FittedSheets', '2.6.1'
end
