.class public final Lcom/meridian/shell/A;
.super Landroid/hardware/biometrics/BiometricPrompt$AuthenticationCallback;
.source "SourceFile"


# instance fields
.field public final synthetic a:Lcom/meridian/shell/B;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/B;)V
    .locals 0

    iput-object p1, p0, Lcom/meridian/shell/A;->a:Lcom/meridian/shell/B;

    invoke-direct {p0}, Landroid/hardware/biometrics/BiometricPrompt$AuthenticationCallback;-><init>()V

    return-void
.end method


# virtual methods
.method public final onAuthenticationError(ILjava/lang/CharSequence;)V
    .locals 1

    iget-object p1, p0, Lcom/meridian/shell/A;->a:Lcom/meridian/shell/B;

    iget-object p1, p1, Lcom/meridian/shell/B;->b:Lcom/meridian/shell/MainActivity$Deck;

    iget-object p1, p1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const/4 p2, 0x0

    const-string v0, "The signature was not confirmed."

    invoke-static {p1, v0, p2}, Lcom/meridian/shell/MainActivity;->i(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V

    return-void
.end method

.method public final onAuthenticationSucceeded(Landroid/hardware/biometrics/BiometricPrompt$AuthenticationResult;)V
    .locals 4

    const-string v0, "The signature did not complete."

    const/4 v1, 0x0

    :try_start_0
    invoke-static {p1}, Lcom/meridian/shell/i;->d(Landroid/hardware/biometrics/BiometricPrompt$AuthenticationResult;)Landroid/hardware/biometrics/BiometricPrompt$CryptoObject;

    move-result-object p1

    if-nez p1, :cond_0

    const/4 p1, 0x0

    goto :goto_0

    :cond_0
    invoke-static {p1}, Lcom/meridian/shell/i;->h(Landroid/hardware/biometrics/BiometricPrompt$CryptoObject;)Ljava/security/Signature;

    move-result-object p1

    :goto_0
    if-nez p1, :cond_1

    iget-object p1, p0, Lcom/meridian/shell/A;->a:Lcom/meridian/shell/B;

    iget-object p1, p1, Lcom/meridian/shell/B;->b:Lcom/meridian/shell/MainActivity$Deck;

    iget-object p1, p1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {p1, v0, v1}, Lcom/meridian/shell/MainActivity;->i(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V

    return-void

    :cond_1
    iget-object v2, p0, Lcom/meridian/shell/A;->a:Lcom/meridian/shell/B;

    iget-object v2, v2, Lcom/meridian/shell/B;->a:Ljava/lang/String;

    sget-object v3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v2, v3}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v2

    invoke-virtual {p1, v2}, Ljava/security/Signature;->update([B)V

    invoke-virtual {p1}, Ljava/security/Signature;->sign()[B

    iget-object p1, p0, Lcom/meridian/shell/A;->a:Lcom/meridian/shell/B;

    iget-object p1, p1, Lcom/meridian/shell/B;->b:Lcom/meridian/shell/MainActivity$Deck;

    iget-object p1, p1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v2, "Signed on this phone."

    const/4 v3, 0x1

    invoke-static {p1, v2, v3}, Lcom/meridian/shell/MainActivity;->i(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_1

    :catch_0
    iget-object p1, p0, Lcom/meridian/shell/A;->a:Lcom/meridian/shell/B;

    iget-object p1, p1, Lcom/meridian/shell/B;->b:Lcom/meridian/shell/MainActivity$Deck;

    iget-object p1, p1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {p1, v0, v1}, Lcom/meridian/shell/MainActivity;->i(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V

    :goto_1
    return-void
.end method
