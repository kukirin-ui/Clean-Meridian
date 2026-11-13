.class public final Lcom/meridian/shell/A;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Ljava/lang/String;

.field public final synthetic b:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/A;->b:Lcom/meridian/shell/MainActivity$Deck;

    iput-object p2, p0, Lcom/meridian/shell/A;->a:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 7

    const-string v0, "meridian_tee_key"

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1c

    const/4 v3, 0x0

    iget-object v4, p0, Lcom/meridian/shell/A;->b:Lcom/meridian/shell/MainActivity$Deck;

    if-ge v1, v2, :cond_0

    iget-object v0, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v1, "A hardware signature needs Android 9 or newer."

    invoke-static {v0, v1, v3}, Lcom/meridian/shell/MainActivity;->j(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V

    return-void

    :cond_0
    iget-object v1, p0, Lcom/meridian/shell/A;->a:Ljava/lang/String;

    if-eqz v1, :cond_4

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v2

    if-eqz v2, :cond_4

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v2, 0xfa0

    if-le v1, v2, :cond_1

    goto :goto_1

    :cond_1
    :try_start_0
    const-string v1, "AndroidKeyStore"

    invoke-static {v1}, Ljava/security/KeyStore;->getInstance(Ljava/lang/String;)Ljava/security/KeyStore;

    move-result-object v1

    const/4 v2, 0x0

    invoke-virtual {v1, v2}, Ljava/security/KeyStore;->load(Ljava/security/KeyStore$LoadStoreParameter;)V

    invoke-virtual {v1, v0}, Ljava/security/KeyStore;->containsAlias(Ljava/lang/String;)Z

    move-result v5

    if-nez v5, :cond_2

    iget-object v5, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v6, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v5}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-static {}, Lcom/meridian/shell/MainActivity;->v()V

    invoke-virtual {v1, v2}, Ljava/security/KeyStore;->load(Ljava/security/KeyStore$LoadStoreParameter;)V

    :cond_2
    invoke-virtual {v1, v0, v2}, Ljava/security/KeyStore;->getKey(Ljava/lang/String;[C)Ljava/security/Key;

    move-result-object v0

    check-cast v0, Ljava/security/PrivateKey;

    if-nez v0, :cond_3

    iget-object v0, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v1, "This phone has no hardware key yet."

    invoke-static {v0, v1, v3}, Lcom/meridian/shell/MainActivity;->j(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V

    return-void

    :cond_3
    const-string v1, "SHA256withECDSA"

    invoke-static {v1}, Ljava/security/Signature;->getInstance(Ljava/lang/String;)Ljava/security/Signature;

    move-result-object v1

    invoke-virtual {v1, v0}, Ljava/security/Signature;->initSign(Ljava/security/PrivateKey;)V

    iget-object v0, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v0}, Lcom/meridian/shell/g;->i(Lcom/meridian/shell/MainActivity;)Ljava/util/concurrent/Executor;

    move-result-object v0

    invoke-static {}, Lcom/meridian/shell/g;->j()V

    iget-object v2, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v2}, Lcom/meridian/shell/g;->a(Landroid/content/Context;)Landroid/hardware/biometrics/BiometricPrompt$Builder;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/g;->b(Landroid/hardware/biometrics/BiometricPrompt$Builder;)Landroid/hardware/biometrics/BiometricPrompt$Builder;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/g;->m(Landroid/hardware/biometrics/BiometricPrompt$Builder;)Landroid/hardware/biometrics/BiometricPrompt$Builder;

    move-result-object v2

    new-instance v5, Lcom/meridian/shell/y;

    invoke-direct {v5}, Ljava/lang/Object;-><init>()V

    invoke-static {v2, v0, v5}, Lcom/meridian/shell/g;->c(Landroid/hardware/biometrics/BiometricPrompt$Builder;Ljava/util/concurrent/Executor;Lcom/meridian/shell/y;)Landroid/hardware/biometrics/BiometricPrompt$Builder;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/g;->f(Landroid/hardware/biometrics/BiometricPrompt$Builder;)Landroid/hardware/biometrics/BiometricPrompt;

    move-result-object v2

    new-instance v5, Landroid/os/CancellationSignal;

    invoke-direct {v5}, Landroid/os/CancellationSignal;-><init>()V

    invoke-static {}, Lcom/meridian/shell/g;->n()V

    invoke-static {v1}, Lcom/meridian/shell/g;->e(Ljava/security/Signature;)Landroid/hardware/biometrics/BiometricPrompt$CryptoObject;

    move-result-object v1

    new-instance v6, Lcom/meridian/shell/z;

    invoke-direct {v6, p0}, Lcom/meridian/shell/z;-><init>(Lcom/meridian/shell/A;)V

    invoke-static {v2, v1, v5, v0, v6}, Lcom/meridian/shell/g;->k(Landroid/hardware/biometrics/BiometricPrompt;Landroid/hardware/biometrics/BiometricPrompt$CryptoObject;Landroid/os/CancellationSignal;Ljava/util/concurrent/Executor;Lcom/meridian/shell/z;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_0

    :catch_0
    iget-object v0, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v1, "The signature did not start."

    invoke-static {v0, v1, v3}, Lcom/meridian/shell/MainActivity;->j(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V

    :goto_0
    return-void

    :cond_4
    :goto_1
    iget-object v0, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v1, "That action could not be signed."

    invoke-static {v0, v1, v3}, Lcom/meridian/shell/MainActivity;->j(Lcom/meridian/shell/MainActivity;Ljava/lang/String;Z)V

    return-void
.end method
