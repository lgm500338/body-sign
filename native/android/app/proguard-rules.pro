# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# 오류 보고서에서 몇 번째 줄인지 알 수 있게 줄 번호는 남겨요
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
# 웹 화면(index.html)과 앱이 주고받는 통로는 이름을 바꾸지 않아요
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
