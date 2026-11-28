.class public Lcom/meridian/shell/MainActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/meridian/shell/MainActivity$Deck;
    }
.end annotation


# static fields
.field public static final H:Ljava/lang/Object;

.field public static volatile I:Ljava/lang/String; = ""

.field public static volatile J:I = 0x0

.field public static volatile K:I = -0x1

.field public static volatile L:Z = false

.field public static volatile M:Z = false

.field public static volatile N:Ljava/net/ServerSocket; = null

.field public static volatile O:Ljava/lang/String; = ""

.field public static volatile P:Z = false

.field public static volatile Q:Ljava/lang/String; = "unknown"

.field public static volatile R:Ljava/lang/String; = ""

.field public static volatile S:I

.field public static volatile T:Ljava/lang/ref/WeakReference;

.field public static U:Ljava/lang/reflect/Method;

.field public static V:Z


# instance fields
.field public A:Z

.field public B:I

.field public C:J

.field public D:F

.field public E:Ljava/lang/String;

.field public F:Ljava/lang/String;

.field public G:I

.field public a:Lcom/meridian/shell/FamilyPrefs$Link;

.field public b:Landroid/webkit/WebView;

.field public final c:Lcom/meridian/shell/p;

.field public final d:Lcom/meridian/shell/d;

.field public final e:Lcom/meridian/shell/p;

.field public volatile f:Z

.field public g:Lorg/json/JSONObject;

.field public h:Lcom/meridian/shell/Y;

.field public final i:Landroid/os/Handler;

.field public volatile j:Ljava/lang/String;

.field public k:Z

.field public l:Z

.field public m:Lorg/json/JSONObject;

.field public n:Ljava/lang/String;

.field public o:J

.field public p:J

.field public q:J

.field public r:I

.field public s:J

.field public t:J

.field public u:J

.field public v:D

.field public w:D

.field public x:Z

.field public y:I

.field public z:Lcom/meridian/shell/s;


# direct methods
.method static constructor <clinit>()V
    .locals 1

    new-instance v0, Ljava/lang/Object;

    invoke-direct {v0}, Ljava/lang/Object;-><init>()V

    sput-object v0, Lcom/meridian/shell/MainActivity;->H:Ljava/lang/Object;

    return-void
.end method

.method public constructor <init>()V
    .locals 6

    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    new-instance v0, Lcom/meridian/shell/p;

    invoke-direct {v0, p0}, Lcom/meridian/shell/p;-><init>(Landroid/content/ContextWrapper;)V

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->c:Lcom/meridian/shell/p;

    new-instance v0, Lcom/meridian/shell/d;

    invoke-direct {v0}, Lcom/meridian/shell/d;-><init>()V

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->d:Lcom/meridian/shell/d;

    new-instance v0, Lcom/meridian/shell/p;

    invoke-direct {v0, p0}, Lcom/meridian/shell/p;-><init>(Lcom/meridian/shell/MainActivity;)V

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->e:Lcom/meridian/shell/p;

    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/meridian/shell/MainActivity;->f:Z

    new-instance v1, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v2

    invoke-direct {v1, v2}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v1, p0, Lcom/meridian/shell/MainActivity;->i:Landroid/os/Handler;

    const-string v1, ""

    iput-object v1, p0, Lcom/meridian/shell/MainActivity;->j:Ljava/lang/String;

    iput-boolean v0, p0, Lcom/meridian/shell/MainActivity;->k:Z

    iput-boolean v0, p0, Lcom/meridian/shell/MainActivity;->l:Z

    iput-object v1, p0, Lcom/meridian/shell/MainActivity;->n:Ljava/lang/String;

    const-wide/16 v2, 0x0

    iput-wide v2, p0, Lcom/meridian/shell/MainActivity;->o:J

    const-wide/16 v4, -0x1

    iput-wide v4, p0, Lcom/meridian/shell/MainActivity;->p:J

    iput-wide v4, p0, Lcom/meridian/shell/MainActivity;->q:J

    iput v0, p0, Lcom/meridian/shell/MainActivity;->r:I

    iput-wide v4, p0, Lcom/meridian/shell/MainActivity;->s:J

    iput-wide v4, p0, Lcom/meridian/shell/MainActivity;->t:J

    iput-wide v2, p0, Lcom/meridian/shell/MainActivity;->u:J

    const-wide/16 v4, 0x0

    iput-wide v4, p0, Lcom/meridian/shell/MainActivity;->v:D

    iput-wide v4, p0, Lcom/meridian/shell/MainActivity;->w:D

    iput-boolean v0, p0, Lcom/meridian/shell/MainActivity;->x:Z

    iput v0, p0, Lcom/meridian/shell/MainActivity;->y:I

    iput-boolean v0, p0, Lcom/meridian/shell/MainActivity;->A:Z

    const/4 v0, -0x1

    iput v0, p0, Lcom/meridian/shell/MainActivity;->B:I

    iput-wide v2, p0, Lcom/meridian/shell/MainActivity;->C:J

    const/high16 v2, -0x40800000    # -1.0f

    iput v2, p0, Lcom/meridian/shell/MainActivity;->D:F

    iput-object v1, p0, Lcom/meridian/shell/MainActivity;->E:Ljava/lang/String;

    iput-object v1, p0, Lcom/meridian/shell/MainActivity;->F:Ljava/lang/String;

    iput v0, p0, Lcom/meridian/shell/MainActivity;->G:I

    return-void
.end method

.method public static A(Ljava/lang/String;)J
    .locals 7

    const-wide/16 v0, 0x0

    if-nez p0, :cond_0

    return-wide v0

    :cond_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v2

    if-nez v2, :cond_1

    return-wide v0

    :cond_1
    const/4 v2, 0x0

    invoke-virtual {p0, v2}, Ljava/lang/String;->charAt(I)C

    move-result v3

    const/16 v4, 0x2d

    const/4 v5, 0x1

    if-ne v3, v4, :cond_2

    move v3, v5

    goto :goto_0

    :cond_2
    move v3, v2

    :goto_0
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v6

    if-ge v3, v6, :cond_3

    invoke-virtual {p0, v3}, Ljava/lang/String;->charAt(I)C

    move-result v6

    invoke-static {v6}, Ljava/lang/Character;->isDigit(C)Z

    move-result v6

    if-eqz v6, :cond_3

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_3
    if-eqz v3, :cond_5

    invoke-virtual {p0, v2}, Ljava/lang/String;->charAt(I)C

    move-result v6

    if-ne v6, v4, :cond_4

    if-ne v3, v5, :cond_4

    goto :goto_1

    :cond_4
    :try_start_0
    invoke-virtual {p0, v2, v3}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_5
    :goto_1
    return-wide v0
.end method

.method public static B(Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    const-string v0, ""

    if-nez p0, :cond_0

    return-object v0

    :cond_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {p0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "ufs"

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-eqz v1, :cond_12

    const-string v1, "0"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_1

    goto/16 :goto_8

    :cond_1
    const-string v1, "4.2"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_11

    const-string v1, "420"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_11

    const-string v1, "0420"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_2

    goto/16 :goto_7

    :cond_2
    const-string v1, "4.1"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_10

    const-string v1, "410"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_10

    const-string v1, "0410"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_3

    goto/16 :goto_6

    :cond_3
    const-string v1, "4.0"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_f

    const-string v1, "400"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_f

    const-string v1, "0400"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_4

    goto/16 :goto_5

    :cond_4
    const-string v1, "3.1"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_e

    const-string v1, "310"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_e

    const-string v1, "0310"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_5

    goto :goto_4

    :cond_5
    const-string v1, "3.0"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_d

    const-string v1, "300"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_6

    goto :goto_3

    :cond_6
    const-string v1, "2.2"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_c

    const-string v1, "220"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_7

    goto :goto_2

    :cond_7
    const-string v1, "2.1"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_b

    const-string v1, "210"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_8

    goto :goto_1

    :cond_8
    const-string v1, "2.0"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_a

    const-string v1, "200"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_9

    goto :goto_0

    :cond_9
    return-object v0

    :cond_a
    :goto_0
    const-string p0, "UFS 2.0"

    return-object p0

    :cond_b
    :goto_1
    const-string p0, "UFS 2.1"

    return-object p0

    :cond_c
    :goto_2
    const-string p0, "UFS 2.2"

    return-object p0

    :cond_d
    :goto_3
    const-string p0, "UFS 3.0"

    return-object p0

    :cond_e
    :goto_4
    const-string p0, "UFS 3.1"

    return-object p0

    :cond_f
    :goto_5
    const-string p0, "UFS 4.0"

    return-object p0

    :cond_10
    :goto_6
    const-string p0, "UFS 4.1"

    return-object p0

    :cond_11
    :goto_7
    const-string p0, "UFS 4.2"

    return-object p0

    :cond_12
    :goto_8
    return-object v0
.end method

.method public static C(ILjava/lang/String;Ljava/lang/String;)V
    .locals 1

    sget v0, Lcom/meridian/shell/MainActivity;->S:I

    if-eq p0, v0, :cond_0

    return-void

    :cond_0
    sget-object p0, Lcom/meridian/shell/MainActivity;->T:Ljava/lang/ref/WeakReference;

    if-nez p0, :cond_1

    const/4 p0, 0x0

    goto :goto_0

    :cond_1
    sget-object p0, Lcom/meridian/shell/MainActivity;->T:Ljava/lang/ref/WeakReference;

    invoke-virtual {p0}, Ljava/lang/ref/Reference;->get()Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Lcom/meridian/shell/MainActivity;

    :goto_0
    if-eqz p0, :cond_2

    const-string v0, "ok"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_2

    const/4 v0, 0x1

    invoke-virtual {p0, v0}, Lcom/meridian/shell/MainActivity;->M(Z)V

    :cond_2
    if-eqz p0, :cond_3

    const-string v0, "external"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_3

    const/4 p1, 0x0

    invoke-virtual {p0, p1}, Lcom/meridian/shell/MainActivity;->M(Z)V

    const-string p1, "setup"

    :cond_3
    if-eqz p0, :cond_4

    invoke-virtual {p0, p1, p2}, Lcom/meridian/shell/MainActivity;->N(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1

    :cond_4
    sput-object p1, Lcom/meridian/shell/MainActivity;->Q:Ljava/lang/String;

    sput-object p2, Lcom/meridian/shell/MainActivity;->R:Ljava/lang/String;

    :goto_1
    return-void
.end method

.method public static D(Ljava/lang/String;)Ljava/lang/String;
    .locals 7

    const-string v0, ""

    if-nez p0, :cond_0

    return-object v0

    :cond_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\s+"

    const-string v2, " "

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_1

    return-object v0

    :cond_1
    const/4 v0, 0x0

    move v1, v0

    :goto_0
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v2

    if-ge v1, v2, :cond_3

    invoke-virtual {p0, v1}, Ljava/lang/String;->charAt(I)C

    move-result v2

    invoke-static {v2}, Ljava/lang/Character;->isUpperCase(C)Z

    move-result v2

    if-eqz v2, :cond_2

    return-object p0

    :cond_2
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_3
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v2

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(I)V

    const/4 v2, 0x1

    move v3, v0

    move v4, v2

    :goto_1
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v5

    if-ge v3, v5, :cond_7

    invoke-virtual {p0, v3}, Ljava/lang/String;->charAt(I)C

    move-result v5

    const/16 v6, 0x20

    if-eq v5, v6, :cond_6

    const/16 v6, 0x2d

    if-eq v5, v6, :cond_6

    const/16 v6, 0x2f

    if-eq v5, v6, :cond_6

    const/16 v6, 0x5f

    if-ne v5, v6, :cond_4

    goto :goto_3

    :cond_4
    if-eqz v4, :cond_5

    invoke-static {v5}, Ljava/lang/Character;->isLetter(C)Z

    move-result v4

    if-eqz v4, :cond_5

    invoke-static {v5}, Ljava/lang/Character;->toUpperCase(C)C

    move-result v4

    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    :goto_2
    move v4, v0

    goto :goto_4

    :cond_5
    invoke-virtual {v1, v5}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    goto :goto_2

    :cond_6
    :goto_3
    invoke-virtual {v1, v5}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    move v4, v2

    :goto_4
    add-int/lit8 v3, v3, 0x1

    goto :goto_1

    :cond_7
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static E(Ljava/lang/String;)Ljava/lang/String;
    .locals 6

    const-class v0, Ljava/lang/String;

    const-string v1, ""

    const/4 v2, 0x0

    const/4 v3, 0x1

    :try_start_0
    sget-boolean v4, Lcom/meridian/shell/MainActivity;->V:Z

    if-nez v4, :cond_0

    sput-boolean v3, Lcom/meridian/shell/MainActivity;->V:Z

    const-string v4, "android.os.SystemProperties"

    invoke-static {v4}, Ljava/lang/Class;->forName(Ljava/lang/String;)Ljava/lang/Class;

    move-result-object v4

    const-string v5, "get"

    filled-new-array {v0, v0}, [Ljava/lang/Class;

    move-result-object v0

    invoke-virtual {v4, v5, v0}, Ljava/lang/Class;->getMethod(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;

    move-result-object v0

    sput-object v0, Lcom/meridian/shell/MainActivity;->U:Ljava/lang/reflect/Method;

    :cond_0
    sget-object v0, Lcom/meridian/shell/MainActivity;->U:Ljava/lang/reflect/Method;

    if-eqz v0, :cond_2

    filled-new-array {p0, v1}, [Ljava/lang/Object;

    move-result-object v4

    invoke-virtual {v0, v2, v4}, Ljava/lang/reflect/Method;->invoke(Ljava/lang/Object;[Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    if-nez v0, :cond_1

    goto :goto_0

    :cond_1
    invoke-static {v0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :goto_0
    return-object v1

    :catchall_0
    sput-object v2, Lcom/meridian/shell/MainActivity;->U:Ljava/lang/reflect/Method;

    :cond_2
    :try_start_1
    new-instance v0, Ljava/lang/ProcessBuilder;

    const-string v2, "getprop"

    filled-new-array {v2, p0}, [Ljava/lang/String;

    move-result-object p0

    invoke-direct {v0, p0}, Ljava/lang/ProcessBuilder;-><init>([Ljava/lang/String;)V

    invoke-virtual {v0, v3}, Ljava/lang/ProcessBuilder;->redirectErrorStream(Z)Ljava/lang/ProcessBuilder;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/ProcessBuilder;->start()Ljava/lang/Process;

    move-result-object p0

    new-instance v0, Ljava/io/BufferedReader;

    new-instance v2, Ljava/io/InputStreamReader;

    invoke-virtual {p0}, Ljava/lang/Process;->getInputStream()Ljava/io/InputStream;

    move-result-object v3

    invoke-direct {v2, v3}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;)V

    invoke-direct {v0, v2}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V

    invoke-virtual {v0}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0}, Ljava/io/BufferedReader;->close()V

    invoke-virtual {p0}, Ljava/lang/Process;->waitFor()I

    if-nez v2, :cond_3

    goto :goto_1

    :cond_3
    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    :catch_0
    :goto_1
    return-object v1
.end method

.method public static F(Ljava/lang/StringBuilder;Z)V
    .locals 1

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    if-eqz p1, :cond_0

    const-string p1, "[earlier output trimmed]"

    invoke-virtual {p0, p1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p1

    if-nez p1, :cond_0

    const-string p1, "[earlier output trimmed]\n"

    invoke-virtual {p1, p0}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    :cond_0
    invoke-static {p0}, Lcom/meridian/shell/MainActivity;->o(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    sget-object p1, Lcom/meridian/shell/MainActivity;->H:Ljava/lang/Object;

    monitor-enter p1

    :try_start_0
    sget-boolean v0, Lcom/meridian/shell/MainActivity;->L:Z

    if-nez v0, :cond_1

    sput-object p0, Lcom/meridian/shell/MainActivity;->I:Ljava/lang/String;

    goto :goto_0

    :catchall_0
    move-exception p0

    goto :goto_1

    :cond_1
    :goto_0
    monitor-exit p1

    return-void

    :goto_1
    monitor-exit p1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    throw p0
.end method

.method public static G()Ljava/lang/String;
    .locals 7

    const/16 v0, 0xc

    new-array v1, v0, [B

    new-instance v2, Ljava/security/SecureRandom;

    invoke-direct {v2}, Ljava/security/SecureRandom;-><init>()V

    invoke-virtual {v2, v1}, Ljava/security/SecureRandom;->nextBytes([B)V

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const/4 v3, 0x0

    :goto_0
    if-ge v3, v0, :cond_0

    aget-byte v4, v1, v3

    sget-object v5, Ljava/util/Locale;->US:Ljava/util/Locale;

    and-int/lit16 v4, v4, 0xff

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v4

    filled-new-array {v4}, [Ljava/lang/Object;

    move-result-object v4

    const-string v6, "%02x"

    invoke-static {v5, v6, v4}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :cond_0
    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public static H(Ljava/io/InputStream;)Ljava/lang/String;
    .locals 6

    if-nez p0, :cond_0

    const-string p0, ""

    return-object p0

    :cond_0
    const/16 v0, 0x800

    new-array v0, v0, [B

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    :goto_0
    invoke-virtual {p0, v0}, Ljava/io/InputStream;->read([B)I

    move-result v2

    const v3, 0xf4240

    const/4 v4, 0x0

    if-lez v2, :cond_1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->length()I

    move-result v5

    if-ge v5, v3, :cond_1

    new-instance v3, Ljava/lang/String;

    sget-object v5, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v3, v0, v4, v2, v5}, Ljava/lang/String;-><init>([BIILjava/nio/charset/Charset;)V

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_0

    :cond_1
    invoke-virtual {p0}, Ljava/io/InputStream;->close()V

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->length()I

    move-result p0

    if-le p0, v3, :cond_2

    invoke-virtual {v1, v4, v3}, Ljava/lang/StringBuilder;->substring(II)Ljava/lang/String;

    move-result-object p0

    return-object p0

    :cond_2
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static I(Ljava/lang/String;)Ljava/lang/String;
    .locals 4

    const-string v0, ""

    const/4 v1, 0x0

    :try_start_0
    new-instance v2, Ljava/io/BufferedReader;

    new-instance v3, Ljava/io/FileReader;

    invoke-direct {v3, p0}, Ljava/io/FileReader;-><init>(Ljava/lang/String;)V

    invoke-direct {v2, v3}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_3
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    :try_start_1
    invoke-virtual {v2}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object p0

    if-nez p0, :cond_0

    goto :goto_0

    :cond_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :goto_0
    :try_start_2
    invoke-virtual {v2}, Ljava/io/BufferedReader;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    :catch_0
    return-object v0

    :catchall_0
    move-exception p0

    move-object v1, v2

    goto :goto_1

    :catch_1
    move-object v1, v2

    goto :goto_2

    :catchall_1
    move-exception p0

    :goto_1
    if-eqz v1, :cond_1

    :try_start_3
    invoke-virtual {v1}, Ljava/io/BufferedReader;->close()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2

    :catch_2
    :cond_1
    throw p0

    :catch_3
    :goto_2
    if-eqz v1, :cond_2

    :try_start_4
    invoke-virtual {v1}, Ljava/io/BufferedReader;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_4

    :catch_4
    :cond_2
    return-object v0
.end method

.method public static J(Ljava/lang/String;ZLorg/json/JSONArray;)V
    .locals 7

    invoke-virtual {p2}, Lorg/json/JSONArray;->length()I

    move-result v0

    const/16 v1, 0x18

    if-lt v0, v1, :cond_0

    return-void

    :cond_0
    const/4 v0, 0x0

    :try_start_0
    new-instance v2, Ljava/io/BufferedReader;

    new-instance v3, Ljava/io/FileReader;

    invoke-direct {v3, p0}, Ljava/io/FileReader;-><init>(Ljava/lang/String;)V

    invoke-direct {v2, v3}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    const/4 p0, 0x1

    move v0, p0

    :cond_1
    :goto_0
    :try_start_1
    invoke-virtual {v2}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v3

    if-eqz v3, :cond_a

    invoke-virtual {p2}, Lorg/json/JSONArray;->length()I

    move-result v4

    if-ge v4, v1, :cond_a

    const/4 v4, 0x0

    if-eqz v0, :cond_2

    move v0, v4

    goto :goto_0

    :cond_2
    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    const-string v5, "\\s+"

    invoke-virtual {v3, v5}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v3

    array-length v5, v3

    const/4 v6, 0x4

    if-ge v5, v6, :cond_3

    goto :goto_0

    :cond_3
    const-string v5, "0A"

    const/4 v6, 0x3

    aget-object v6, v3, v6

    invoke-virtual {v5, v6}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v5

    if-nez v5, :cond_4

    goto :goto_0

    :cond_4
    aget-object v5, v3, p0

    const/16 v6, 0x3a

    invoke-virtual {v5, v6}, Ljava/lang/String;->indexOf(I)I

    move-result v5

    if-gtz v5, :cond_5

    goto :goto_0

    :cond_5
    if-eqz p1, :cond_6

    const-string v4, ""

    goto :goto_1

    :catchall_0
    move-exception p0

    move-object v0, v2

    goto :goto_3

    :catch_0
    move-object v0, v2

    goto :goto_4

    :cond_6
    aget-object v6, v3, p0

    invoke-virtual {v6, v4, v5}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->s(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    :goto_1
    if-nez p1, :cond_7

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v6

    if-nez v6, :cond_7

    goto :goto_0

    :cond_7
    aget-object v3, v3, p0

    add-int/lit8 v5, v5, 0x1

    invoke-virtual {v3, v5}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v3

    const/16 v5, 0x10

    invoke-static {v3, v5}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;I)I

    move-result v3

    if-lez v3, :cond_1

    const v5, 0xffff

    if-le v3, v5, :cond_8

    goto :goto_0

    :cond_8
    if-eqz p1, :cond_9

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "tcp6:"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    goto :goto_2

    :cond_9
    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, ":"

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    :goto_2
    invoke-virtual {p2, v3}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto/16 :goto_0

    :cond_a
    :try_start_2
    invoke-virtual {v2}, Ljava/io/BufferedReader;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_3

    goto :goto_5

    :catchall_1
    move-exception p0

    :goto_3
    if-eqz v0, :cond_b

    :try_start_3
    invoke-virtual {v0}, Ljava/io/BufferedReader;->close()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_1

    :catch_1
    :cond_b
    throw p0

    :catch_2
    :goto_4
    if-eqz v0, :cond_c

    :try_start_4
    invoke-virtual {v0}, Ljava/io/BufferedReader;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_3

    :catch_3
    :cond_c
    :goto_5
    return-void
.end method

.method public static K(Ljava/lang/String;)I
    .locals 8

    invoke-static {p0}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    sget-object v0, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {p0, v0}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v0

    const/4 v1, -0x1

    if-nez v0, :cond_0

    return v1

    :cond_0
    const-string v0, "idle"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    const/4 v2, 0x0

    if-eqz v0, :cond_1

    return v2

    :cond_1
    const-string v0, "%"

    const-string v3, " "

    invoke-virtual {p0, v0, v3}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    const-string v0, "\\s+"

    invoke-virtual {p0, v0}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    aget-object p0, p0, v2

    invoke-static {p0}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v2

    const-wide/16 v4, 0x0

    cmp-long p0, v2, v4

    if-gez p0, :cond_2

    return v1

    :cond_2
    const-wide/16 v4, 0x64

    cmp-long p0, v2, v4

    if-gtz p0, :cond_3

    long-to-int p0, v2

    return p0

    :cond_3
    const-wide/16 v6, 0x3e8

    cmp-long p0, v2, v6

    if-gtz p0, :cond_4

    long-to-double v0, v2

    const-wide/high16 v2, 0x4024000000000000L    # 10.0

    div-double/2addr v0, v2

    invoke-static {v0, v1}, Ljava/lang/Math;->round(D)J

    move-result-wide v0

    invoke-static {v4, v5, v0, v1}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v0

    long-to-int p0, v0

    return p0

    :cond_4
    return v1
.end method

.method public static L(Ljava/lang/String;)Z
    .locals 3

    const/4 v0, 0x0

    if-eqz p0, :cond_3

    const-string v1, "https://api.github.com/"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_0

    goto :goto_0

    :cond_0
    const/16 v1, 0x40

    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(I)I

    move-result v1

    if-gez v1, :cond_3

    const/16 v1, 0x20

    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(I)I

    move-result v1

    if-gez v1, :cond_3

    const/16 v1, 0x5c

    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(I)I

    move-result v1

    if-ltz v1, :cond_1

    goto :goto_0

    :cond_1
    const-string v1, "https://api.github.com/repos/kukirin-ui/Meridian/releases"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    const/4 v2, 0x1

    if-eqz v1, :cond_2

    return v2

    :cond_2
    const-string v1, "https://api.github.com/repositories/"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_3

    const-string v1, "/releases"

    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result p0

    if-ltz p0, :cond_3

    move v0, v2

    :cond_3
    :goto_0
    return v0
.end method

.method public static O()Ljava/lang/String;
    .locals 5

    sget-object v0, Landroid/os/Build;->MODEL:Ljava/lang/String;

    const-string v1, ""

    if-nez v0, :cond_0

    move-object v0, v1

    :cond_0
    sget-object v2, Landroid/os/Build;->DEVICE:Ljava/lang/String;

    if-nez v2, :cond_1

    goto :goto_0

    :cond_1
    move-object v1, v2

    :goto_0
    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "ro.soc.model"

    invoke-static {v3}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v3, " "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, "ro.hardware"

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, "ro.product.board"

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, "ro.board.platform"

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, "ro.product.device"

    invoke-static {v0}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {v0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public static Q(Ljava/lang/String;)Landroid/content/Intent;
    .locals 3

    new-instance v0, Landroid/content/Intent;

    invoke-direct {v0}, Landroid/content/Intent;-><init>()V

    const-string v1, "com.termux"

    const-string v2, "com.termux.app.RunCommandService"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->setClassName(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "com.termux.RUN_COMMAND"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "com.termux.RUN_COMMAND_PATH"

    const-string v2, "/data/data/com.termux/files/usr/bin/bash"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "-lc"

    filled-new-array {v1, p0}, [Ljava/lang/String;

    move-result-object p0

    const-string v1, "com.termux.RUN_COMMAND_ARGUMENTS"

    invoke-virtual {v0, v1, p0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    const-string p0, "com.termux.RUN_COMMAND_WORKDIR"

    const-string v1, "/data/data/com.termux/files/home"

    invoke-virtual {v0, p0, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string p0, "com.termux.RUN_COMMAND_BACKGROUND"

    const/4 v1, 0x1

    invoke-virtual {v0, p0, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    const-string p0, "com.termux.RUN_COMMAND_SESSION_ACTION"

    const-string v1, "0"

    invoke-virtual {v0, p0, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    return-object v0
.end method

.method public static R()Lorg/json/JSONArray;
    .locals 11

    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    :try_start_0
    new-instance v1, Ljava/io/File;

    const-string v2, "/sys/class/thermal"

    invoke-direct {v1, v2}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v1

    if-eqz v1, :cond_5

    invoke-static {v1}, Ljava/util/Arrays;->sort([Ljava/lang/Object;)V

    array-length v2, v1

    const/4 v3, 0x0

    :goto_0
    if-ge v3, v2, :cond_5

    aget-object v4, v1, v3

    invoke-virtual {v4}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v5

    const-string v6, "thermal_zone"

    invoke-virtual {v5, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v5

    if-nez v5, :cond_0

    goto :goto_1

    :cond_0
    new-instance v5, Ljava/io/File;

    const-string v6, "temp"

    invoke-direct {v5, v4, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v5}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v6

    if-nez v6, :cond_1

    goto :goto_1

    :cond_1
    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v5

    const-wide/16 v7, 0x3e8

    cmp-long v7, v5, v7

    long-to-double v5, v5

    if-lez v7, :cond_2

    const-wide v7, 0x408f400000000000L    # 1000.0

    div-double/2addr v5, v7

    :cond_2
    new-instance v7, Ljava/io/File;

    const-string v8, "type"

    invoke-direct {v7, v4, v8}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v7}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    new-instance v8, Lorg/json/JSONObject;

    invoke-direct {v8}, Lorg/json/JSONObject;-><init>()V

    const-string v9, "name"

    invoke-virtual {v7}, Ljava/lang/String;->length()I

    move-result v10

    if-nez v10, :cond_3

    invoke-virtual {v4}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v7

    :cond_3
    invoke-virtual {v8, v9, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v4, "c"

    const-wide/high16 v9, 0x4024000000000000L    # 10.0

    mul-double/2addr v5, v9

    invoke-static {v5, v6}, Ljava/lang/Math;->round(D)J

    move-result-wide v5

    long-to-double v5, v5

    div-double/2addr v5, v9

    invoke-virtual {v8, v4, v5, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;

    invoke-virtual {v0, v8}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v4
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    const/16 v5, 0x18

    if-lt v4, v5, :cond_4

    goto :goto_2

    :cond_4
    :goto_1
    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    :catch_0
    :cond_5
    :goto_2
    return-object v0
.end method

.method public static S(J)I
    .locals 2

    const-wide/16 v0, 0x0

    cmp-long v0, p0, v0

    if-gtz v0, :cond_0

    const/4 p0, 0x0

    return p0

    :cond_0
    const-wide/32 v0, 0xf4240

    cmp-long v0, p0, v0

    if-lez v0, :cond_1

    long-to-double p0, p0

    const-wide v0, 0x412e848000000000L    # 1000000.0

    div-double/2addr p0, v0

    invoke-static {p0, p1}, Ljava/lang/Math;->round(D)J

    move-result-wide p0

    :goto_0
    long-to-int p0, p0

    return p0

    :cond_1
    const-wide/16 v0, 0x2710

    cmp-long v0, p0, v0

    if-lez v0, :cond_2

    long-to-double p0, p0

    const-wide v0, 0x408f400000000000L    # 1000.0

    div-double/2addr p0, v0

    invoke-static {p0, p1}, Ljava/lang/Math;->round(D)J

    move-result-wide p0

    goto :goto_0

    :cond_2
    long-to-int p0, p0

    return p0
.end method

.method public static T(Ljava/io/File;)Ljava/lang/String;
    .locals 2

    if-eqz p0, :cond_2

    invoke-virtual {p0}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v0

    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {v0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v0

    const-string v1, "ufs"

    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_0

    goto :goto_0

    :cond_0
    new-instance v0, Ljava/io/File;

    const-string v1, "ufs_version"

    invoke-direct {v0, p0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/shell/MainActivity;->B(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_1

    return-object v0

    :cond_1
    new-instance v0, Ljava/io/File;

    const-string v1, "device_descriptor/specification_version"

    invoke-direct {v0, p0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Lcom/meridian/shell/MainActivity;->B(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0

    :cond_2
    :goto_0
    const-string p0, ""

    return-object p0
.end method

.method public static a(Lcom/meridian/shell/MainActivity;)Lorg/json/JSONArray;
    .locals 10

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v0, "/sys/devices/system/cpu/cpu"

    new-instance v1, Lorg/json/JSONArray;

    invoke-direct {v1}, Lorg/json/JSONArray;-><init>()V

    const/4 v2, 0x0

    iput v2, p0, Lcom/meridian/shell/MainActivity;->r:I

    :goto_0
    const/16 v3, 0x10

    if-ge v2, v3, :cond_3

    :try_start_0
    new-instance v3, Ljava/io/File;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v5, "/cpufreq/scaling_cur_freq"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-direct {v3, v4}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3}, Ljava/io/File;->isFile()Z

    move-result v4

    if-nez v4, :cond_0

    if-lez v2, :cond_2

    new-instance v3, Ljava/io/File;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-direct {v3, v4}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3}, Ljava/io/File;->isDirectory()Z

    move-result v3

    if-nez v3, :cond_2

    goto :goto_2

    :cond_0
    iget v4, p0, Lcom/meridian/shell/MainActivity;->r:I

    add-int/lit8 v4, v4, 0x1

    iput v4, p0, Lcom/meridian/shell/MainActivity;->r:I

    invoke-virtual {v3}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v3

    new-instance v5, Lorg/json/JSONObject;

    invoke-direct {v5}, Lorg/json/JSONObject;-><init>()V

    const-string v6, "id"

    invoke-virtual {v5, v6, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "mhz"

    const-wide/16 v7, 0x0

    cmp-long v9, v3, v7

    if-gtz v9, :cond_1

    goto :goto_1

    :cond_1
    long-to-double v3, v3

    const-wide v7, 0x408f400000000000L    # 1000.0

    div-double/2addr v3, v7

    invoke-static {v3, v4}, Ljava/lang/Math;->round(D)J

    move-result-wide v7

    :goto_1
    invoke-virtual {v5, v6, v7, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    invoke-virtual {v1, v5}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :cond_2
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :catch_0
    :cond_3
    :goto_2
    return-object v1
.end method

.method public static b(Lcom/meridian/shell/MainActivity;)Ljava/lang/String;
    .locals 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 p0, 0x0

    :try_start_0
    new-instance v0, Ljava/io/BufferedReader;

    new-instance v1, Ljava/io/FileReader;

    const-string v2, "/proc/cpuinfo"

    invoke-direct {v1, v2}, Ljava/io/FileReader;-><init>(Ljava/lang/String;)V

    invoke-direct {v0, v1}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    :cond_0
    :try_start_1
    invoke-virtual {v0}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object p0

    if-eqz p0, :cond_2

    const-string v1, "Hardware"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_1

    const-string v1, "model name"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_1

    const-string v1, "Processor"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_0

    goto :goto_0

    :catchall_0
    move-exception p0

    goto :goto_1

    :catch_0
    move-object p0, v0

    goto :goto_2

    :cond_1
    :goto_0
    const/16 v1, 0x3a

    invoke-virtual {p0, v1}, Ljava/lang/String;->indexOf(I)I

    move-result v1

    if-lez v1, :cond_0

    add-int/lit8 v1, v1, 0x1

    invoke-virtual {p0, v1}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :try_start_2
    invoke-virtual {v0}, Ljava/io/BufferedReader;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_4

    goto :goto_4

    :cond_2
    :try_start_3
    invoke-virtual {v0}, Ljava/io/BufferedReader;->close()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_3

    goto :goto_3

    :catchall_1
    move-exception v0

    move-object v3, v0

    move-object v0, p0

    move-object p0, v3

    :goto_1
    if-eqz v0, :cond_3

    :try_start_4
    invoke-virtual {v0}, Ljava/io/BufferedReader;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_1

    :catch_1
    :cond_3
    throw p0

    :catch_2
    :goto_2
    if-eqz p0, :cond_4

    :try_start_5
    invoke-virtual {p0}, Ljava/io/BufferedReader;->close()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_3

    :catch_3
    :cond_4
    :goto_3
    const-string p0, ""

    :catch_4
    :goto_4
    return-object p0
.end method

.method public static c(Lcom/meridian/shell/MainActivity;)I
    .locals 21

    move-object/from16 v0, p0

    invoke-virtual/range {p0 .. p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/16 v1, 0x64

    const-wide/high16 v2, 0x4059000000000000L    # 100.0

    const-wide/16 v4, 0x0

    const/4 v7, 0x0

    :try_start_0
    new-instance v8, Ljava/io/BufferedReader;

    new-instance v9, Ljava/io/FileReader;

    const-string v10, "/proc/stat"

    invoke-direct {v9, v10}, Ljava/io/FileReader;-><init>(Ljava/lang/String;)V

    invoke-direct {v8, v9}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    move-wide v9, v4

    move-wide v11, v9

    :goto_0
    :try_start_1
    invoke-virtual {v8}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v7

    if-eqz v7, :cond_5

    const-string v13, "cpu"

    invoke-virtual {v7, v13}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v13

    if-nez v13, :cond_0

    goto :goto_3

    :cond_0
    const-string v13, "cpu "

    invoke-virtual {v7, v13}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v13

    if-eqz v13, :cond_1

    goto :goto_0

    :cond_1
    invoke-virtual {v7}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v7

    const-string v13, "\\s+"

    invoke-virtual {v7, v13}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v7

    array-length v13, v7

    const/4 v14, 0x5

    if-ge v13, v14, :cond_2

    goto :goto_0

    :cond_2
    const/4 v13, 0x4

    aget-object v13, v7, v13

    invoke-static {v13}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v15

    array-length v13, v7

    if-le v13, v14, :cond_3

    aget-object v13, v7, v14

    invoke-static {v13}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v13

    goto :goto_1

    :catchall_0
    move-exception v0

    move-object v7, v8

    goto :goto_6

    :catch_0
    move-object v7, v8

    goto :goto_7

    :cond_3
    move-wide v13, v4

    :goto_1
    add-long/2addr v15, v13

    const/4 v13, 0x1

    move-wide/from16 v17, v4

    :goto_2
    array-length v14, v7

    if-ge v13, v14, :cond_4

    const/16 v14, 0x8

    if-gt v13, v14, :cond_4

    aget-object v14, v7, v13

    invoke-static {v14}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v19

    add-long v17, v17, v19

    add-int/lit8 v13, v13, 0x1

    goto :goto_2

    :cond_4
    add-long/2addr v11, v15

    add-long v9, v9, v17

    goto :goto_0

    :cond_5
    :goto_3
    iget-wide v13, v0, Lcom/meridian/shell/MainActivity;->q:J

    cmp-long v7, v13, v4

    if-ltz v7, :cond_8

    cmp-long v7, v9, v13

    if-lez v7, :cond_8

    sub-long v13, v9, v13

    iget-wide v6, v0, Lcom/meridian/shell/MainActivity;->p:J

    sub-long v6, v11, v6

    cmp-long v16, v13, v4

    if-lez v16, :cond_6

    sub-long v6, v13, v6

    long-to-double v6, v6

    mul-double/2addr v6, v2

    long-to-double v13, v13

    div-double/2addr v6, v13

    invoke-static {v6, v7}, Ljava/lang/Math;->round(D)J

    move-result-wide v6

    long-to-int v6, v6

    goto :goto_4

    :cond_6
    const/4 v6, 0x0

    :goto_4
    if-gez v6, :cond_7

    const/4 v6, 0x0

    :cond_7
    if-le v6, v1, :cond_9

    move v6, v1

    goto :goto_5

    :cond_8
    const/4 v6, 0x0

    :cond_9
    :goto_5
    iput-wide v9, v0, Lcom/meridian/shell/MainActivity;->q:J

    iput-wide v11, v0, Lcom/meridian/shell/MainActivity;->p:J
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :try_start_2
    invoke-virtual {v8}, Ljava/io/BufferedReader;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_4

    goto :goto_8

    :catchall_1
    move-exception v0

    :goto_6
    if-eqz v7, :cond_a

    :try_start_3
    invoke-virtual {v7}, Ljava/io/BufferedReader;->close()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_1

    :catch_1
    :cond_a
    throw v0

    :catch_2
    :goto_7
    if-eqz v7, :cond_b

    :try_start_4
    invoke-virtual {v7}, Ljava/io/BufferedReader;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_3

    :catch_3
    :cond_b
    const/4 v6, 0x0

    :catch_4
    :goto_8
    new-instance v0, Ljava/io/File;

    const-string v7, "/sys/devices/system/cpu"

    invoke-direct {v0, v7}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v0

    if-nez v0, :cond_c

    :goto_9
    const/4 v7, -0x1

    goto/16 :goto_c

    :cond_c
    array-length v8, v0

    const/4 v9, 0x0

    const/4 v10, 0x0

    const/4 v11, 0x0

    :goto_a
    if-ge v9, v8, :cond_12

    aget-object v12, v0, v9

    invoke-virtual {v12}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v13

    const-string v14, "cpu\\d+"

    invoke-virtual {v13, v14}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v13

    if-nez v13, :cond_d

    goto :goto_b

    :cond_d
    new-instance v13, Ljava/io/File;

    const-string v14, "cpufreq/scaling_cur_freq"

    invoke-direct {v13, v12, v14}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v13}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v13

    invoke-static {v13}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v13

    invoke-static {v13}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v13

    new-instance v7, Ljava/io/File;

    const-string v15, "cpufreq/cpuinfo_max_freq"

    invoke-direct {v7, v12, v15}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v7}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v17

    new-instance v7, Ljava/io/File;

    const-string v15, "cpufreq/cpuinfo_min_freq"

    invoke-direct {v7, v12, v15}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v7}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v19

    cmp-long v7, v17, v19

    if-lez v7, :cond_11

    cmp-long v7, v13, v4

    if-gtz v7, :cond_e

    goto :goto_b

    :cond_e
    sub-long v13, v13, v19

    long-to-double v12, v13

    mul-double/2addr v12, v2

    sub-long v14, v17, v19

    long-to-double v14, v14

    div-double/2addr v12, v14

    invoke-static {v12, v13}, Ljava/lang/Math;->round(D)J

    move-result-wide v12

    long-to-int v7, v12

    if-gez v7, :cond_f

    const/4 v7, 0x0

    :cond_f
    if-le v7, v1, :cond_10

    move v7, v1

    :cond_10
    add-int/2addr v11, v7

    add-int/lit8 v10, v10, 0x1

    :cond_11
    :goto_b
    add-int/lit8 v9, v9, 0x1

    goto :goto_a

    :cond_12
    if-nez v10, :cond_13

    goto :goto_9

    :cond_13
    int-to-double v0, v11

    int-to-double v2, v10

    div-double/2addr v0, v2

    invoke-static {v0, v1}, Ljava/lang/Math;->round(D)J

    move-result-wide v0

    long-to-int v7, v0

    :goto_c
    if-lez v6, :cond_14

    goto :goto_d

    :cond_14
    if-ltz v7, :cond_15

    move v6, v7

    goto :goto_d

    :cond_15
    const/4 v6, 0x0

    :goto_d
    return v6
.end method

.method public static d(Lcom/meridian/shell/MainActivity;)I
    .locals 11

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->E:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_1

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->E:Ljava/lang/String;

    invoke-static {v0}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v0

    invoke-static {v0, v1}, Lcom/meridian/shell/MainActivity;->S(J)I

    move-result v0

    if-lez v0, :cond_0

    goto/16 :goto_6

    :cond_0
    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->E:Ljava/lang/String;

    :cond_1
    const-string v7, "/sys/class/misc/mali0/device/clock"

    const-string v8, "/sys/class/misc/mali0/device/cur_freq"

    const-string v1, "/sys/kernel/gpu/gpu_clock"

    const-string v2, "/sys/kernel/gpu/gpu_freq"

    const-string v3, "/sys/devices/platform/exynos-gpu/gpu_clock"

    const-string v4, "/sys/devices/platform/exynos-gpu/gpu_freq"

    const-string v5, "/sys/class/kgsl/kgsl-3d0/gpuclk"

    const-string v6, "/sys/class/kgsl/kgsl-3d0/devfreq/cur_freq"

    filled-new-array/range {v1 .. v8}, [Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    move v2, v1

    :goto_0
    const/16 v3, 0x8

    if-ge v2, v3, :cond_3

    aget-object v3, v0, v2

    invoke-static {v3}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v4

    invoke-static {v4, v5}, Lcom/meridian/shell/MainActivity;->S(J)I

    move-result v4

    if-lez v4, :cond_2

    iput-object v3, p0, Lcom/meridian/shell/MainActivity;->E:Ljava/lang/String;

    move v0, v4

    goto/16 :goto_6

    :cond_2
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_3
    new-instance v0, Ljava/io/File;

    const-string v2, "/sys/class/devfreq"

    invoke-direct {v0, v2}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v0

    const-string v2, "cur_freq"

    if-eqz v0, :cond_6

    array-length v3, v0

    move v4, v1

    :goto_1
    if-ge v4, v3, :cond_6

    aget-object v5, v0, v4

    invoke-virtual {v5}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v6

    invoke-static {v6}, Lcom/meridian/shell/MainActivity;->v(Ljava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_4

    goto :goto_2

    :cond_4
    new-instance v6, Ljava/io/File;

    invoke-direct {v6, v5, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v6}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-static {v6}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v6

    invoke-static {v6, v7}, Lcom/meridian/shell/MainActivity;->S(J)I

    move-result v6

    if-lez v6, :cond_5

    iput-object v5, p0, Lcom/meridian/shell/MainActivity;->E:Ljava/lang/String;

    move v0, v6

    goto/16 :goto_6

    :cond_5
    :goto_2
    add-int/lit8 v4, v4, 0x1

    goto :goto_1

    :cond_6
    new-instance v0, Ljava/io/File;

    const-string v3, "/sys/devices/platform"

    invoke-direct {v0, v3}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v0

    if-eqz v0, :cond_a

    array-length v3, v0

    move v4, v1

    :goto_3
    if-ge v4, v3, :cond_a

    aget-object v5, v0, v4

    invoke-virtual {v5}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v6

    invoke-static {v6}, Lcom/meridian/shell/MainActivity;->v(Ljava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_7

    goto :goto_5

    :cond_7
    new-instance v6, Ljava/lang/StringBuilder;

    const-string v7, "devfreq/"

    invoke-direct {v6, v7}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v6, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v7, "/cur_freq"

    invoke-virtual {v6, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    const-string v7, "gpu_clock"

    const-string v8, "gpu_freq"

    filled-new-array {v7, v8, v2, v6}, [Ljava/lang/String;

    move-result-object v6

    move v7, v1

    :goto_4
    const/4 v8, 0x4

    if-ge v7, v8, :cond_9

    aget-object v8, v6, v7

    new-instance v9, Ljava/io/File;

    invoke-direct {v9, v5, v8}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v9}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v8

    invoke-static {v8}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-static {v9}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v9

    invoke-static {v9, v10}, Lcom/meridian/shell/MainActivity;->S(J)I

    move-result v9

    if-lez v9, :cond_8

    iput-object v8, p0, Lcom/meridian/shell/MainActivity;->E:Ljava/lang/String;

    move v0, v9

    goto :goto_6

    :cond_8
    add-int/lit8 v7, v7, 0x1

    goto :goto_4

    :cond_9
    :goto_5
    add-int/lit8 v4, v4, 0x1

    goto :goto_3

    :cond_a
    move v0, v1

    :goto_6
    return v0
.end method

.method public static e(Lcom/meridian/shell/MainActivity;)I
    .locals 13

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->F:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_1

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->F:Ljava/lang/String;

    invoke-static {v0}, Lcom/meridian/shell/MainActivity;->K(Ljava/lang/String;)I

    move-result v0

    if-ltz v0, :cond_0

    goto/16 :goto_4

    :cond_0
    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->F:Ljava/lang/String;

    :cond_1
    const-string v6, "/sys/class/kgsl/kgsl-3d0/devfreq/gpu_load"

    const-string v7, "/sys/class/misc/mali0/device/utilization"

    const-string v1, "/sys/kernel/gpu/gpu_busy"

    const-string v2, "/sys/kernel/gpu/gpu_utilization"

    const-string v3, "/sys/devices/platform/exynos-gpu/gpu_busy"

    const-string v4, "/sys/devices/platform/exynos-gpu/utilization"

    const-string v5, "/sys/class/kgsl/kgsl-3d0/gpu_busy_percentage"

    filled-new-array/range {v1 .. v7}, [Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    move v2, v1

    :goto_0
    const/4 v3, 0x7

    if-ge v2, v3, :cond_3

    aget-object v3, v0, v2

    invoke-static {v3}, Lcom/meridian/shell/MainActivity;->K(Ljava/lang/String;)I

    move-result v4

    if-ltz v4, :cond_2

    iput-object v3, p0, Lcom/meridian/shell/MainActivity;->F:Ljava/lang/String;

    move v0, v4

    goto/16 :goto_4

    :cond_2
    add-int/lit8 v2, v2, 0x1

    goto :goto_0

    :cond_3
    new-instance v0, Ljava/io/File;

    const-string v2, "/sys/class/devfreq"

    invoke-direct {v0, v2}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v0

    const/4 v2, -0x1

    if-eqz v0, :cond_9

    array-length v3, v0

    move v4, v1

    :goto_1
    if-ge v4, v3, :cond_9

    aget-object v5, v0, v4

    invoke-virtual {v5}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v6

    invoke-static {v6}, Lcom/meridian/shell/MainActivity;->v(Ljava/lang/String;)Z

    move-result v6

    if-nez v6, :cond_4

    goto :goto_3

    :cond_4
    new-instance v6, Ljava/io/File;

    const-string v7, "load"

    invoke-direct {v6, v5, v7}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v6}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/String;->length()I

    move-result v7

    if-nez v7, :cond_5

    goto :goto_3

    :cond_5
    invoke-virtual {v6}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v6

    const-string v7, "\\s+"

    invoke-virtual {v6, v7}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v6

    array-length v7, v6

    const/4 v8, 0x2

    if-lt v7, v8, :cond_7

    aget-object v7, v6, v1

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v7

    const/4 v9, 0x1

    aget-object v6, v6, v9

    invoke-static {v6}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v9

    const-wide/16 v11, 0x0

    cmp-long v6, v9, v11

    if-lez v6, :cond_6

    const-wide/high16 v11, 0x4059000000000000L    # 100.0

    long-to-double v6, v7

    mul-double/2addr v6, v11

    long-to-double v8, v9

    div-double/2addr v6, v8

    invoke-static {v6, v7}, Ljava/lang/Math;->round(D)J

    move-result-wide v6

    const-wide/16 v8, 0x64

    invoke-static {v8, v9, v6, v7}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v6

    long-to-int v6, v6

    goto :goto_2

    :cond_6
    move v6, v2

    goto :goto_2

    :cond_7
    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->K(Ljava/lang/String;)I

    move-result v6

    :goto_2
    if-ltz v6, :cond_8

    iput-object v5, p0, Lcom/meridian/shell/MainActivity;->F:Ljava/lang/String;

    move v0, v6

    goto :goto_4

    :cond_8
    :goto_3
    add-int/lit8 v4, v4, 0x1

    goto :goto_1

    :cond_9
    move v0, v2

    :goto_4
    return v0
.end method

.method public static f(Lcom/meridian/shell/MainActivity;)[J
    .locals 8

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 p0, 0x7

    new-array v0, p0, [J

    const/4 v1, 0x0

    const/4 v2, 0x0

    :try_start_0
    new-instance v3, Ljava/io/BufferedReader;

    new-instance v4, Ljava/io/FileReader;

    const-string v5, "/proc/meminfo"

    invoke-direct {v4, v5}, Ljava/io/FileReader;-><init>(Ljava/lang/String;)V

    invoke-direct {v3, v4}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_2
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    :cond_0
    :goto_0
    :try_start_1
    invoke-virtual {v3}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v2

    if-eqz v2, :cond_8

    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    const-string v5, "\\s+"

    invoke-virtual {v4, v5}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v4

    array-length v5, v4

    const/4 v6, 0x1

    if-le v5, v6, :cond_1

    aget-object v4, v4, v6

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v4

    goto :goto_1

    :cond_1
    const-wide/16 v4, 0x0

    :goto_1
    const-string v7, "MemTotal:"

    invoke-virtual {v2, v7}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v7

    if-eqz v7, :cond_2

    aput-wide v4, v0, v1

    goto :goto_0

    :catchall_0
    move-exception p0

    move-object v2, v3

    goto :goto_2

    :catch_0
    move-object v2, v3

    goto :goto_3

    :cond_2
    const-string v7, "MemAvailable:"

    invoke-virtual {v2, v7}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v7

    if-eqz v7, :cond_3

    aput-wide v4, v0, v6

    goto :goto_0

    :cond_3
    const-string v6, "SwapTotal:"

    invoke-virtual {v2, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_4

    const/4 v2, 0x2

    aput-wide v4, v0, v2

    goto :goto_0

    :cond_4
    const-string v6, "SwapFree:"

    invoke-virtual {v2, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_5

    const/4 v2, 0x3

    aput-wide v4, v0, v2

    goto :goto_0

    :cond_5
    const-string v6, "Cached:"

    invoke-virtual {v2, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_6

    const/4 v2, 0x4

    aput-wide v4, v0, v2

    goto :goto_0

    :cond_6
    const-string v6, "Buffers:"

    invoke-virtual {v2, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_7

    const/4 v2, 0x5

    aput-wide v4, v0, v2

    goto :goto_0

    :cond_7
    const-string v6, "MemFree:"

    invoke-virtual {v2, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_0

    const/4 v2, 0x6

    aput-wide v4, v0, v2
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto :goto_0

    :cond_8
    :try_start_2
    invoke-virtual {v3}, Ljava/io/BufferedReader;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_3

    goto :goto_4

    :catchall_1
    move-exception p0

    :goto_2
    if-eqz v2, :cond_9

    :try_start_3
    invoke-virtual {v2}, Ljava/io/BufferedReader;->close()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_1

    :catch_1
    :cond_9
    throw p0

    :catch_2
    :goto_3
    if-eqz v2, :cond_a

    :try_start_4
    invoke-virtual {v2}, Ljava/io/BufferedReader;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_3

    :catch_3
    :cond_a
    :goto_4
    if-ge v1, p0, :cond_b

    aget-wide v2, v0, v1

    const-wide/16 v4, 0x400

    mul-long/2addr v2, v4

    aput-wide v2, v0, v1

    add-int/lit8 v1, v1, 0x1

    goto :goto_4

    :cond_b
    return-object v0
.end method

.method public static g(Lcom/meridian/shell/MainActivity;)[D
    .locals 20

    move-object/from16 v0, p0

    const/4 v1, 0x0

    const/4 v2, 0x1

    const/4 v3, 0x2

    const/4 v4, -0x1

    invoke-virtual {v0, v4}, Lcom/meridian/shell/MainActivity;->t(I)[J

    move-result-object v4

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v5

    const-wide/16 v7, 0x0

    if-nez v4, :cond_0

    iput-boolean v2, v0, Lcom/meridian/shell/MainActivity;->x:Z

    iput-wide v7, v0, Lcom/meridian/shell/MainActivity;->v:D

    iput-wide v7, v0, Lcom/meridian/shell/MainActivity;->w:D

    const-wide/16 v4, -0x1

    iput-wide v4, v0, Lcom/meridian/shell/MainActivity;->s:J

    iput v1, v0, Lcom/meridian/shell/MainActivity;->y:I

    new-array v0, v3, [D

    fill-array-data v0, :array_0

    goto/16 :goto_3

    :cond_0
    iput-boolean v1, v0, Lcom/meridian/shell/MainActivity;->x:Z

    iget-wide v9, v0, Lcom/meridian/shell/MainActivity;->s:J

    const-wide/16 v11, 0x0

    cmp-long v11, v9, v11

    if-ltz v11, :cond_7

    iget-wide v11, v0, Lcom/meridian/shell/MainActivity;->u:J

    cmp-long v13, v5, v11

    if-lez v13, :cond_7

    sub-long v11, v5, v11

    long-to-double v11, v11

    const-wide v13, 0x408f400000000000L    # 1000.0

    div-double/2addr v11, v13

    const-wide v13, 0x3fa47ae147ae147bL    # 0.04

    cmpg-double v13, v11, v13

    if-gez v13, :cond_1

    iget-wide v4, v0, Lcom/meridian/shell/MainActivity;->v:D

    iget-wide v6, v0, Lcom/meridian/shell/MainActivity;->w:D

    new-array v0, v3, [D

    aput-wide v4, v0, v1

    aput-wide v6, v0, v2

    goto/16 :goto_3

    :cond_1
    aget-wide v13, v4, v1

    cmp-long v15, v13, v9

    if-ltz v15, :cond_6

    aget-wide v15, v4, v2

    move-object/from16 v17, v4

    iget-wide v3, v0, Lcom/meridian/shell/MainActivity;->t:J

    cmp-long v18, v15, v3

    if-gez v18, :cond_2

    goto/16 :goto_1

    :cond_2
    const-wide/high16 v18, 0x4020000000000000L    # 8.0

    cmpg-double v18, v11, v18

    if-gez v18, :cond_8

    sub-long/2addr v13, v9

    long-to-double v9, v13

    div-double/2addr v9, v11

    sub-long v3, v15, v3

    long-to-double v3, v3

    div-double/2addr v3, v11

    cmpl-double v11, v9, v7

    if-nez v11, :cond_3

    cmpl-double v12, v3, v7

    if-nez v12, :cond_3

    iget v12, v0, Lcom/meridian/shell/MainActivity;->y:I

    add-int/2addr v12, v2

    iput v12, v0, Lcom/meridian/shell/MainActivity;->y:I

    goto :goto_0

    :cond_3
    iput v1, v0, Lcom/meridian/shell/MainActivity;->y:I

    :goto_0
    if-ltz v11, :cond_4

    cmpl-double v11, v3, v7

    if-ltz v11, :cond_4

    const-wide v11, 0x41bdcd6500000000L    # 5.0E8

    cmpg-double v13, v9, v11

    if-gez v13, :cond_4

    cmpg-double v11, v3, v11

    if-gez v11, :cond_4

    iget-wide v11, v0, Lcom/meridian/shell/MainActivity;->v:D

    const-wide v13, 0x3fd6666666666666L    # 0.35

    mul-double/2addr v11, v13

    const-wide v15, 0x3fe4cccccccccccdL    # 0.65

    mul-double/2addr v9, v15

    add-double/2addr v9, v11

    iput-wide v9, v0, Lcom/meridian/shell/MainActivity;->v:D

    iget-wide v9, v0, Lcom/meridian/shell/MainActivity;->w:D

    mul-double/2addr v9, v13

    mul-double/2addr v3, v15

    add-double/2addr v3, v9

    iput-wide v3, v0, Lcom/meridian/shell/MainActivity;->w:D

    :cond_4
    iget v3, v0, Lcom/meridian/shell/MainActivity;->y:I

    const/4 v4, 0x5

    if-lt v3, v4, :cond_8

    iput v1, v0, Lcom/meridian/shell/MainActivity;->y:I

    iget v3, v0, Lcom/meridian/shell/MainActivity;->G:I

    invoke-virtual {v0, v3}, Lcom/meridian/shell/MainActivity;->t(I)[J

    move-result-object v4

    if-nez v4, :cond_5

    iput v3, v0, Lcom/meridian/shell/MainActivity;->G:I

    goto :goto_2

    :cond_5
    aget-wide v9, v4, v1

    iput-wide v9, v0, Lcom/meridian/shell/MainActivity;->s:J

    aget-wide v1, v4, v2

    iput-wide v1, v0, Lcom/meridian/shell/MainActivity;->t:J

    iput-wide v5, v0, Lcom/meridian/shell/MainActivity;->u:J

    iput-wide v7, v0, Lcom/meridian/shell/MainActivity;->v:D

    iput-wide v7, v0, Lcom/meridian/shell/MainActivity;->w:D

    const/4 v0, 0x2

    new-array v0, v0, [D

    fill-array-data v0, :array_1

    goto :goto_3

    :cond_6
    move-object/from16 v17, v4

    :goto_1
    iput-wide v7, v0, Lcom/meridian/shell/MainActivity;->v:D

    iput-wide v7, v0, Lcom/meridian/shell/MainActivity;->w:D

    iput v1, v0, Lcom/meridian/shell/MainActivity;->y:I

    goto :goto_2

    :cond_7
    move-object/from16 v17, v4

    :cond_8
    :goto_2
    aget-wide v3, v17, v1

    iput-wide v3, v0, Lcom/meridian/shell/MainActivity;->s:J

    aget-wide v3, v17, v2

    iput-wide v3, v0, Lcom/meridian/shell/MainActivity;->t:J

    iput-wide v5, v0, Lcom/meridian/shell/MainActivity;->u:J

    iget-wide v3, v0, Lcom/meridian/shell/MainActivity;->v:D

    iget-wide v5, v0, Lcom/meridian/shell/MainActivity;->w:D

    const/4 v0, 0x2

    new-array v0, v0, [D

    aput-wide v3, v0, v1

    aput-wide v5, v0, v2

    :goto_3
    return-object v0

    nop

    :array_0
    .array-data 8
        0x0
        0x0
    .end array-data

    :array_1
    .array-data 8
        0x0
        0x0
    .end array-data
.end method

.method public static h(Lcom/meridian/shell/MainActivity;Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v0, ""

    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object p0

    const/4 v1, 0x0

    invoke-virtual {p0, p1, v1}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object p0

    iget-object p0, p0, Landroid/content/pm/PackageInfo;->versionName:Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    if-nez p0, :cond_0

    goto :goto_0

    :cond_0
    move-object v0, p0

    :catch_0
    :goto_0
    return-object v0
.end method

.method public static i(Lcom/meridian/shell/MainActivity;[B)J
    .locals 6

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string p0, "HTTP "

    const/4 v0, 0x0

    :try_start_0
    new-instance v1, Ljava/net/URL;

    const-string v2, "https://speed.cloudflare.com/__up"

    invoke-direct {v1, v2}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v1

    check-cast v1, Ljava/net/HttpURLConnection;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_2

    const/16 v2, 0x1f40

    :try_start_1
    invoke-virtual {v1, v2}, Ljava/net/URLConnection;->setConnectTimeout(I)V

    const v2, 0xc350

    invoke-virtual {v1, v2}, Ljava/net/URLConnection;->setReadTimeout(I)V

    const/4 v2, 0x1

    invoke-virtual {v1, v2}, Ljava/net/URLConnection;->setDoOutput(Z)V

    const-string v2, "POST"

    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    array-length v2, p1

    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setFixedLengthStreamingMode(I)V

    const-string v2, "Content-Type"

    const-string v3, "application/octet-stream"

    invoke-virtual {v1, v2, v3}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v2

    invoke-virtual {v1}, Ljava/net/URLConnection;->getOutputStream()Ljava/io/OutputStream;

    move-result-object v4
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :try_start_2
    invoke-virtual {v4, p1}, Ljava/io/OutputStream;->write([B)V

    invoke-virtual {v4}, Ljava/io/OutputStream;->flush()V

    invoke-virtual {v4}, Ljava/io/OutputStream;->close()V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    :try_start_3
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result p1

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v4

    sub-long/2addr v4, v2

    const-wide/32 v2, 0xf4240

    div-long/2addr v4, v2

    const-wide/16 v2, 0x1

    invoke-static {v2, v3, v4, v5}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v2
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    const/16 v4, 0xc8

    if-lt p1, v4, :cond_0

    const/16 v4, 0x12c

    if-ge p1, v4, :cond_0

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    return-wide v2

    :cond_0
    :try_start_4
    new-instance v2, Ljava/lang/Exception;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3, p0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-direct {v2, p0}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw v2
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    :catchall_0
    move-exception p0

    goto :goto_0

    :catchall_1
    move-exception p0

    move-object v0, v4

    goto :goto_0

    :catchall_2
    move-exception p0

    move-object v1, v0

    :goto_0
    if-eqz v0, :cond_1

    :try_start_5
    invoke-virtual {v0}, Ljava/io/OutputStream;->close()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_0

    :catch_0
    :cond_1
    if-eqz v1, :cond_2

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_2
    throw p0
.end method

.method public static j(Lcom/meridian/shell/MainActivity;)Lorg/json/JSONObject;
    .locals 35

    move-object/from16 v0, p0

    iget-object v1, v0, Lcom/meridian/shell/MainActivity;->m:Lorg/json/JSONObject;

    if-eqz v1, :cond_0

    goto/16 :goto_1e

    :cond_0
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    const-string v2, "ro.soc.model"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v3, "soc"

    invoke-virtual {v1, v3, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.hardware"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v3, "hardware"

    invoke-virtual {v1, v3, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.product.brand"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v3, "brand"

    invoke-virtual {v1, v3, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.product.device"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v4, "device"

    invoke-virtual {v1, v4, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.product.board"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v4, "board"

    invoke-virtual {v1, v4, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.product.manufacturer"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v4, "maker"

    invoke-virtual {v1, v4, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const/4 v2, 0x3

    new-array v5, v2, [Ljava/lang/String;

    const/4 v6, 0x0

    const-string v7, ""

    aput-object v7, v5, v6

    const/4 v8, 0x1

    aput-object v7, v5, v8

    const/4 v9, 0x2

    aput-object v7, v5, v9

    sget-object v10, Landroid/opengl/EGL14;->EGL_NO_DISPLAY:Landroid/opengl/EGLDisplay;

    sget-object v11, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    sget-object v12, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    const/4 v13, 0x4

    :try_start_0
    sget-object v14, Landroid/opengl/EGL14;->EGL_NO_DISPLAY:Landroid/opengl/EGLDisplay;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-ne v10, v14, :cond_3

    if-eq v10, v14, :cond_10

    :try_start_1
    sget-object v14, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    sget-object v15, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    invoke-static {v10, v14, v14, v15}, Landroid/opengl/EGL14;->eglMakeCurrent(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;Landroid/opengl/EGLSurface;Landroid/opengl/EGLContext;)Z

    sget-object v14, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    if-eq v12, v14, :cond_1

    invoke-static {v10, v12}, Landroid/opengl/EGL14;->eglDestroySurface(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;)Z

    :cond_1
    sget-object v12, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    if-eq v11, v12, :cond_2

    :goto_0
    invoke-static {v10, v11}, Landroid/opengl/EGL14;->eglDestroyContext(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLContext;)Z

    :cond_2
    invoke-static {v10}, Landroid/opengl/EGL14;->eglTerminate(Landroid/opengl/EGLDisplay;)Z
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    goto/16 :goto_5

    :cond_3
    :try_start_2
    new-array v14, v9, [I

    invoke-static {v10, v14, v6, v14, v8}, Landroid/opengl/EGL14;->eglInitialize(Landroid/opengl/EGLDisplay;[II[II)Z

    move-result v14
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    if-nez v14, :cond_5

    :try_start_3
    sget-object v14, Landroid/opengl/EGL14;->EGL_NO_DISPLAY:Landroid/opengl/EGLDisplay;

    if-eq v10, v14, :cond_10

    sget-object v14, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    sget-object v15, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    invoke-static {v10, v14, v14, v15}, Landroid/opengl/EGL14;->eglMakeCurrent(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;Landroid/opengl/EGLSurface;Landroid/opengl/EGLContext;)Z

    sget-object v14, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    if-eq v12, v14, :cond_4

    invoke-static {v10, v12}, Landroid/opengl/EGL14;->eglDestroySurface(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;)Z

    :cond_4
    sget-object v12, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    if-eq v11, v12, :cond_2

    goto :goto_0

    :cond_5
    const/16 v14, 0x3040

    const/16 v15, 0x3033

    const/16 v2, 0x3038

    :try_start_4
    filled-new-array {v14, v13, v15, v8, v2}, [I

    move-result-object v15

    new-array v14, v8, [Landroid/opengl/EGLConfig;

    new-array v13, v8, [I

    const/16 v16, 0x0

    const/16 v18, 0x0

    const/16 v19, 0x1

    const/16 v21, 0x0

    move-object/from16 v24, v14

    move-object v14, v10

    move-object/from16 v17, v24

    move-object/from16 v20, v13

    invoke-static/range {v14 .. v21}, Landroid/opengl/EGL14;->eglChooseConfig(Landroid/opengl/EGLDisplay;[II[Landroid/opengl/EGLConfig;II[II)Z

    move-result v14

    if-eqz v14, :cond_d

    aget v13, v13, v6

    if-ge v13, v8, :cond_6

    goto/16 :goto_4

    :cond_6
    const/16 v13, 0x3098

    filled-new-array {v13, v9, v2}, [I

    move-result-object v13

    aget-object v14, v24, v6

    sget-object v15, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    invoke-static {v10, v14, v15, v13, v6}, Landroid/opengl/EGL14;->eglCreateContext(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLConfig;Landroid/opengl/EGLContext;[II)Landroid/opengl/EGLContext;

    move-result-object v11

    const/16 v13, 0x3057

    const/16 v14, 0x3056

    filled-new-array {v13, v8, v14, v8, v2}, [I

    move-result-object v2

    aget-object v13, v24, v6

    invoke-static {v10, v13, v2, v6}, Landroid/opengl/EGL14;->eglCreatePbufferSurface(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLConfig;[II)Landroid/opengl/EGLSurface;

    move-result-object v12

    invoke-static {v10, v12, v12, v11}, Landroid/opengl/EGL14;->eglMakeCurrent(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;Landroid/opengl/EGLSurface;Landroid/opengl/EGLContext;)Z

    move-result v2
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    if-nez v2, :cond_8

    :try_start_5
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_DISPLAY:Landroid/opengl/EGLDisplay;

    if-eq v10, v2, :cond_10

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    sget-object v13, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    invoke-static {v10, v2, v2, v13}, Landroid/opengl/EGL14;->eglMakeCurrent(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;Landroid/opengl/EGLSurface;Landroid/opengl/EGLContext;)Z

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    if-eq v12, v2, :cond_7

    invoke-static {v10, v12}, Landroid/opengl/EGL14;->eglDestroySurface(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;)Z

    :cond_7
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_1

    if-eq v11, v2, :cond_2

    goto/16 :goto_0

    :cond_8
    const/16 v2, 0x1f01

    :try_start_6
    invoke-static {v2}, Landroid/opengl/GLES20;->glGetString(I)Ljava/lang/String;

    move-result-object v2

    const/16 v13, 0x1f02

    invoke-static {v13}, Landroid/opengl/GLES20;->glGetString(I)Ljava/lang/String;

    move-result-object v13

    const/16 v14, 0x1f00

    invoke-static {v14}, Landroid/opengl/GLES20;->glGetString(I)Ljava/lang/String;

    move-result-object v14

    if-nez v2, :cond_9

    move-object v2, v7

    goto :goto_1

    :cond_9
    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    :goto_1
    aput-object v2, v5, v6

    if-nez v13, :cond_a

    move-object v2, v7

    goto :goto_2

    :cond_a
    invoke-virtual {v13}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    :goto_2
    aput-object v2, v5, v8

    if-nez v14, :cond_b

    move-object v2, v7

    goto :goto_3

    :cond_b
    invoke-virtual {v14}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    :goto_3
    aput-object v2, v5, v9
    :try_end_6
    .catchall {:try_start_6 .. :try_end_6} :catchall_0

    :try_start_7
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_DISPLAY:Landroid/opengl/EGLDisplay;

    if-eq v10, v2, :cond_10

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    sget-object v13, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    invoke-static {v10, v2, v2, v13}, Landroid/opengl/EGL14;->eglMakeCurrent(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;Landroid/opengl/EGLSurface;Landroid/opengl/EGLContext;)Z

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    if-eq v12, v2, :cond_c

    invoke-static {v10, v12}, Landroid/opengl/EGL14;->eglDestroySurface(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;)Z

    :cond_c
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    if-eq v11, v2, :cond_2

    goto/16 :goto_0

    :cond_d
    :goto_4
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_DISPLAY:Landroid/opengl/EGLDisplay;

    if-eq v10, v2, :cond_10

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    sget-object v13, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    invoke-static {v10, v2, v2, v13}, Landroid/opengl/EGL14;->eglMakeCurrent(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;Landroid/opengl/EGLSurface;Landroid/opengl/EGLContext;)Z

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    if-eq v12, v2, :cond_e

    invoke-static {v10, v12}, Landroid/opengl/EGL14;->eglDestroySurface(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;)Z

    :cond_e
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    if-eq v11, v2, :cond_2

    goto/16 :goto_0

    :catchall_0
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_DISPLAY:Landroid/opengl/EGLDisplay;

    if-eq v10, v2, :cond_10

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    sget-object v13, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;

    invoke-static {v10, v2, v2, v13}, Landroid/opengl/EGL14;->eglMakeCurrent(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;Landroid/opengl/EGLSurface;Landroid/opengl/EGLContext;)Z

    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_SURFACE:Landroid/opengl/EGLSurface;

    if-eq v12, v2, :cond_f

    invoke-static {v10, v12}, Landroid/opengl/EGL14;->eglDestroySurface(Landroid/opengl/EGLDisplay;Landroid/opengl/EGLSurface;)Z

    :cond_f
    sget-object v2, Landroid/opengl/EGL14;->EGL_NO_CONTEXT:Landroid/opengl/EGLContext;
    :try_end_7
    .catchall {:try_start_7 .. :try_end_7} :catchall_1

    if-eq v11, v2, :cond_2

    goto/16 :goto_0

    :catchall_1
    :cond_10
    :goto_5
    aget-object v2, v5, v6

    if-nez v2, :cond_11

    move-object v2, v7

    goto :goto_6

    :cond_11
    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    :goto_6
    aget-object v10, v5, v8

    if-nez v10, :cond_12

    move-object v10, v7

    goto :goto_7

    :cond_12
    invoke-virtual {v10}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v10

    :goto_7
    aget-object v5, v5, v9

    if-nez v2, :cond_13

    move-object v9, v7

    goto :goto_8

    :cond_13
    sget-object v9, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {v2, v9}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v9

    :goto_8
    const-string v11, "xclipse"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v11

    if-eqz v11, :cond_14

    const-string v5, "AMD"

    goto :goto_c

    :cond_14
    const-string v11, "adreno"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v11

    if-eqz v11, :cond_15

    const-string v5, "Qualcomm"

    goto :goto_c

    :cond_15
    const-string v11, "mali"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v11

    if-nez v11, :cond_1d

    const-string v11, "immortalis"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v11

    if-eqz v11, :cond_16

    goto :goto_b

    :cond_16
    const-string v11, "powervr"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v11

    if-eqz v11, :cond_17

    const-string v5, "Imagination"

    goto :goto_c

    :cond_17
    const-string v11, "maleoon"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v11

    if-eqz v11, :cond_18

    const-string v5, "Huawei"

    goto :goto_c

    :cond_18
    const-string v11, "nvidia"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v11

    if-nez v11, :cond_1c

    const-string v11, "tegra"

    invoke-virtual {v9, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v9

    if-eqz v9, :cond_19

    goto :goto_a

    :cond_19
    if-eqz v5, :cond_1b

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->z(Ljava/lang/String;)Z

    move-result v9

    if-eqz v9, :cond_1a

    goto :goto_9

    :cond_1a
    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v5

    goto :goto_c

    :cond_1b
    :goto_9
    move-object v5, v7

    goto :goto_c

    :cond_1c
    :goto_a
    const-string v5, "NVIDIA"

    goto :goto_c

    :cond_1d
    :goto_b
    const-string v5, "ARM"

    :goto_c
    if-eqz v2, :cond_1f

    invoke-virtual {v2}, Ljava/lang/String;->length()I

    move-result v9

    if-nez v9, :cond_1e

    goto :goto_d

    :cond_1e
    const-string v9, "(?i)(xclipse\\s*\\d+|adreno\\s*(?:\\d+[a-z]*)|mali-?[a-z0-9]+|immortalis-?[a-z0-9]+|powervr\\s*[a-z0-9]+)"

    invoke-static {v9}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v9

    invoke-virtual {v9, v2}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v9

    invoke-virtual {v9}, Ljava/util/regex/Matcher;->find()Z

    move-result v11

    if-nez v11, :cond_20

    :cond_1f
    :goto_d
    move-object v9, v7

    goto :goto_e

    :cond_20
    invoke-virtual {v9, v8}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v9

    const-string v11, "\\s+"

    const-string v12, " "

    invoke-virtual {v9, v11, v12}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    invoke-static {v9}, Lcom/meridian/shell/MainActivity;->D(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    :goto_e
    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v11

    if-nez v11, :cond_21

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->z(Ljava/lang/String;)Z

    move-result v11

    if-nez v11, :cond_21

    move-object v9, v2

    :cond_21
    :try_start_8
    const-string v11, "activity"

    invoke-virtual {v0, v11}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v11

    check-cast v11, Landroid/app/ActivityManager;

    if-nez v11, :cond_22

    :catchall_2
    :goto_f
    move-object v11, v7

    goto :goto_10

    :cond_22
    invoke-virtual {v11}, Landroid/app/ActivityManager;->getDeviceConfigurationInfo()Landroid/content/pm/ConfigurationInfo;

    move-result-object v11

    if-nez v11, :cond_23

    goto :goto_f

    :cond_23
    invoke-virtual {v11}, Landroid/content/pm/ConfigurationInfo;->getGlEsVersion()Ljava/lang/String;

    move-result-object v11

    if-nez v11, :cond_24

    goto :goto_f

    :cond_24
    invoke-virtual {v11}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v11
    :try_end_8
    .catchall {:try_start_8 .. :try_end_8} :catchall_2

    :goto_10
    const-string v12, "renderer"

    invoke-virtual {v1, v12, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v12, "glVersion"

    invoke-virtual {v1, v12, v10}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v10, "glVendor"

    invoke-virtual {v1, v10, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v5, "egl"

    invoke-virtual {v1, v5, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v5, "vulkan"

    invoke-virtual {v1, v5, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v5

    if-lez v5, :cond_25

    move-object v2, v9

    :cond_25
    const-string v5, "gpu"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.product.vendor.marketname"

    const-string v5, "ro.product.odm.marketname"

    const-string v9, "ro.product.marketname"

    const-string v10, "ro.product.system.marketname"

    const-string v11, "ro.product.product.marketname"

    filled-new-array {v9, v2, v5, v10, v11}, [Ljava/lang/String;

    move-result-object v2

    move v5, v6

    :goto_11
    const/4 v9, 0x5

    if-ge v5, v9, :cond_27

    aget-object v9, v2, v5

    invoke-static {v9}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v10

    if-le v10, v8, :cond_26

    sget-object v10, Landroid/os/Build;->MODEL:Ljava/lang/String;

    invoke-virtual {v9, v10}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v10

    if-nez v10, :cond_26

    goto :goto_12

    :cond_26
    add-int/lit8 v5, v5, 0x1

    goto :goto_11

    :cond_27
    :try_start_9
    invoke-virtual/range {p0 .. p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    const-string v5, "device_name"

    invoke-static {v2, v5}, Landroid/provider/Settings$Global;->getString(Landroid/content/ContentResolver;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    if-eqz v2, :cond_28

    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v2

    if-le v2, v8, :cond_28

    sget-object v2, Landroid/os/Build;->MODEL:Ljava/lang/String;

    invoke-virtual {v9, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2
    :try_end_9
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_9} :catch_0

    if-nez v2, :cond_28

    goto :goto_12

    :catch_0
    :cond_28
    sget-object v2, Landroid/os/Build;->MODEL:Ljava/lang/String;

    if-nez v2, :cond_29

    move-object v9, v7

    goto :goto_12

    :cond_29
    move-object v9, v2

    :goto_12
    const-string v2, "shown"

    invoke-virtual {v1, v2, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.board.platform"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v5, "platform"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.product.cpu.abi"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v5, "abi"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.build.version.sdk"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v5, "sdk"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.build.version.security_patch"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v5, "patch"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.build.display.id"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v5, "buildId"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.build.date"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v5, "built"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.build.version.oneui"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v8

    const-wide/16 v10, 0x2710

    cmp-long v5, v8, v10

    if-gez v5, :cond_2a

    goto :goto_13

    :cond_2a
    div-long v10, v8, v10

    const-wide/16 v12, 0x64

    div-long/2addr v8, v12

    rem-long/2addr v8, v12

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, v10, v11}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v5, "."

    invoke-virtual {v2, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v8, v9}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    :goto_13
    const-string v5, "oneui"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "ro.build.fingerprint"

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v5, "fingerprint"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1, v3, v7}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->D(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v3, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1, v4, v7}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->D(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v4, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "/sys/class/sec/sec_hw_param/ddr_type"

    const-string v3, "/sys/devices/virtual/sec/sec_hw_param/ddr_type"

    const-string v4, "/sys/class/sec/sec_hw_param/lpddr_type"

    const-string v5, "/sys/devices/platform/ddr_type"

    filled-new-array {v2, v3, v4, v5}, [Ljava/lang/String;

    move-result-object v2

    move v4, v6

    const/4 v3, 0x4

    :goto_14
    if-ge v4, v3, :cond_2c

    aget-object v5, v2, v4

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->x(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v8

    if-lez v8, :cond_2b

    goto/16 :goto_17

    :cond_2b
    add-int/lit8 v4, v4, 0x1

    goto :goto_14

    :cond_2c
    const-string v2, "ro.boot.hardware.ddr"

    const-string v3, "ro.vendor.ddr_type"

    const-string v4, "ro.boot.ddr_type"

    filled-new-array {v4, v2, v3}, [Ljava/lang/String;

    move-result-object v2

    move v4, v6

    const/4 v3, 0x3

    :goto_15
    if-ge v4, v3, :cond_2e

    aget-object v5, v2, v4

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->E(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->x(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v8

    if-lez v8, :cond_2d

    goto/16 :goto_17

    :cond_2d
    add-int/lit8 v4, v4, 0x1

    goto :goto_15

    :cond_2e
    invoke-static {}, Lcom/meridian/shell/MainActivity;->O()Ljava/lang/String;

    move-result-object v2

    const-string v33, "tensor g5"

    const-string v34, "zuma"

    const-string v8, "s5e9965"

    const-string v9, "exynos2600"

    const-string v10, "exynos 2600"

    const-string v11, "sm-s942"

    const-string v12, "m1s"

    const-string v13, "s5e9955"

    const-string v14, "exynos2500"

    const-string v15, "exynos 2500"

    const-string v16, "sm-s938"

    const-string v17, "sm-s931"

    const-string v18, "s5e9945"

    const-string v19, "exynos2400"

    const-string v20, "exynos 2400"

    const-string v21, "sm-s921"

    const-string v22, "sm-s926"

    const-string v23, "sm-s928"

    const-string v24, "sm8650"

    const-string v25, "sm8750"

    const-string v26, "sm8735"

    const-string v27, "sm8635"

    const-string v28, "mt6989"

    const-string v29, "mt6991"

    const-string v30, "dimensity 9300"

    const-string v31, "dimensity 9400"

    const-string v32, "tensor g4"

    filled-new-array/range {v8 .. v34}, [Ljava/lang/String;

    move-result-object v3

    invoke-static {v2, v3}, Lcom/meridian/shell/MainActivity;->q(Ljava/lang/String;[Ljava/lang/String;)Z

    move-result v3

    const-string v4, "LPDDR5X"

    if-eqz v3, :cond_2f

    :goto_16
    move-object v5, v4

    goto :goto_17

    :cond_2f
    const-string v13, "exynos 2200"

    const-string v14, "tensor g3"

    const-string v8, "sm8550"

    const-string v9, "sm8475"

    const-string v10, "sm8450"

    const-string v11, "s5e9925"

    const-string v12, "exynos2200"

    filled-new-array/range {v8 .. v14}, [Ljava/lang/String;

    move-result-object v3

    invoke-static {v2, v3}, Lcom/meridian/shell/MainActivity;->q(Ljava/lang/String;[Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_30

    goto :goto_16

    :cond_30
    const-string v14, "helio g80"

    const-string v15, "helio g99"

    const-string v8, "sm7325"

    const-string v9, "sm6375"

    const-string v10, "sm6225"

    const-string v11, "mt6769"

    const-string v12, "mt6765"

    const-string v13, "helio g85"

    filled-new-array/range {v8 .. v15}, [Ljava/lang/String;

    move-result-object v3

    invoke-static {v2, v3}, Lcom/meridian/shell/MainActivity;->q(Ljava/lang/String;[Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_31

    const-string v2, "LPDDR4X"

    move-object v5, v2

    goto :goto_17

    :cond_31
    move-object v5, v7

    :goto_17
    const-string v2, "ramType"

    invoke-virtual {v1, v2, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v12, "/sys/devices/platform/112b0000.ufshc/ufs_version"

    const-string v13, "/sys/devices/platform/soc/1d84000.ufshc/device_descriptor/specification_version"

    const-string v8, "/sys/block/sda/device/spec_version"

    const-string v9, "/sys/block/sda/device/rev"

    const-string v10, "/sys/class/scsi_host/host0/ufs_version"

    const-string v11, "/sys/devices/platform/soc/1d84000.ufshc/ufs_version"

    filled-new-array/range {v8 .. v13}, [Ljava/lang/String;

    move-result-object v2

    move v3, v6

    :goto_18
    const/4 v4, 0x6

    if-ge v3, v4, :cond_33

    aget-object v4, v2, v3

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->B(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v5

    if-lez v5, :cond_32

    goto :goto_1c

    :cond_32
    add-int/lit8 v3, v3, 0x1

    goto :goto_18

    :cond_33
    new-instance v2, Ljava/io/File;

    const-string v3, "/sys/devices/platform"

    invoke-direct {v2, v3}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v2

    if-nez v2, :cond_35

    :cond_34
    move-object v4, v7

    goto :goto_1c

    :cond_35
    move v3, v6

    move v4, v3

    :goto_19
    array-length v5, v2

    if-ge v3, v5, :cond_34

    const/16 v5, 0x30

    if-ge v4, v5, :cond_34

    add-int/lit8 v4, v4, 0x1

    aget-object v5, v2, v3

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->T(Ljava/io/File;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v8

    if-lez v8, :cond_36

    move-object v4, v5

    goto :goto_1c

    :cond_36
    aget-object v5, v2, v3

    invoke-virtual {v5}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v5

    if-nez v5, :cond_37

    goto :goto_1b

    :cond_37
    move v8, v6

    :goto_1a
    array-length v9, v5

    if-ge v8, v9, :cond_39

    const/16 v9, 0x18

    if-ge v8, v9, :cond_39

    aget-object v9, v5, v8

    invoke-static {v9}, Lcom/meridian/shell/MainActivity;->T(Ljava/io/File;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->length()I

    move-result v10

    if-lez v10, :cond_38

    move-object v4, v9

    goto :goto_1c

    :cond_38
    add-int/lit8 v8, v8, 0x1

    goto :goto_1a

    :cond_39
    :goto_1b
    add-int/lit8 v3, v3, 0x1

    goto :goto_19

    :goto_1c
    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v2

    if-lez v2, :cond_3a

    move-object v7, v4

    goto :goto_1d

    :cond_3a
    invoke-static {}, Lcom/meridian/shell/MainActivity;->O()Ljava/lang/String;

    move-result-object v2

    const-string v11, "sm-s942"

    const-string v12, "m1s"

    const-string v8, "s5e9965"

    const-string v9, "exynos2600"

    const-string v10, "exynos 2600"

    const-string v13, "sm8750"

    const-string v14, "sm8735"

    filled-new-array/range {v8 .. v14}, [Ljava/lang/String;

    move-result-object v3

    invoke-static {v2, v3}, Lcom/meridian/shell/MainActivity;->q(Ljava/lang/String;[Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_3b

    const-string v7, "UFS 4.1 class"

    goto :goto_1d

    :cond_3b
    const-string v12, "exynos2400"

    const-string v13, "exynos 2400"

    const-string v8, "s5e9955"

    const-string v9, "exynos2500"

    const-string v10, "exynos 2500"

    const-string v11, "s5e9945"

    const-string v14, "sm8650"

    const-string v15, "sm8550"

    filled-new-array/range {v8 .. v15}, [Ljava/lang/String;

    move-result-object v3

    invoke-static {v2, v3}, Lcom/meridian/shell/MainActivity;->q(Ljava/lang/String;[Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_3c

    const-string v7, "UFS 4.0 class"

    goto :goto_1d

    :cond_3c
    const-string v3, "sm8450"

    const-string v4, "sm7325"

    const-string v5, "exynos2200"

    const-string v6, "exynos 2200"

    filled-new-array {v3, v4, v5, v6}, [Ljava/lang/String;

    move-result-object v3

    invoke-static {v2, v3}, Lcom/meridian/shell/MainActivity;->q(Ljava/lang/String;[Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_3d

    const-string v7, "UFS 3.1 class"

    :cond_3d
    :goto_1d
    const-string v2, "ufs"

    invoke-virtual {v1, v2, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    iput-object v1, v0, Lcom/meridian/shell/MainActivity;->m:Lorg/json/JSONObject;

    :goto_1e
    return-object v1
.end method

.method public static k(Lcom/meridian/shell/MainActivity;Ljava/lang/String;I)[J
    .locals 18

    const/4 v0, 0x0

    invoke-virtual/range {p0 .. p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v1, "HTTP "

    const/4 v2, 0x0

    :try_start_0
    new-instance v3, Ljava/net/URL;

    move-object/from16 v4, p1

    invoke-direct {v3, v4}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v3

    check-cast v3, Ljava/net/HttpURLConnection;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_1

    const/16 v4, 0x1f40

    :try_start_1
    invoke-virtual {v3, v4}, Ljava/net/URLConnection;->setConnectTimeout(I)V

    const v4, 0xc350

    invoke-virtual {v3, v4}, Ljava/net/URLConnection;->setReadTimeout(I)V

    invoke-virtual {v3, v0}, Ljava/net/URLConnection;->setUseCaches(Z)V

    const-string v4, "Cache-Control"

    const-string v5, "no-store"

    invoke-virtual {v3, v4, v5}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v4

    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v6

    const/16 v7, 0xc8

    if-ne v6, v7, :cond_2

    invoke-virtual {v3}, Ljava/net/URLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v2

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v6

    const/16 v1, 0x4000

    new-array v1, v1, [B

    const-wide/16 v8, 0x0

    move-wide v10, v8

    :goto_0
    invoke-virtual {v2, v1}, Ljava/io/InputStream;->read([B)I

    move-result v12

    if-lez v12, :cond_0

    move/from16 v13, p2

    int-to-long v14, v13

    cmp-long v14, v10, v14

    if-gez v14, :cond_0

    int-to-long v14, v12

    add-long/2addr v10, v14

    goto :goto_0

    :cond_0
    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v12

    sub-long/2addr v12, v6

    const-wide/32 v6, 0xf4240

    div-long/2addr v12, v6

    const-wide/16 v14, 0x1

    invoke-static {v14, v15, v12, v13}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v12

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v16

    sub-long v16, v16, v4

    div-long v4, v16, v6

    invoke-static {v14, v15, v4, v5}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v4

    cmp-long v1, v10, v8

    if-lez v1, :cond_1

    const/4 v1, 0x3

    new-array v1, v1, [J

    aput-wide v10, v1, v0

    const/4 v0, 0x1

    aput-wide v12, v1, v0

    const/4 v0, 0x2

    aput-wide v4, v1, v0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :try_start_2
    invoke-virtual {v2}, Ljava/io/InputStream;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    :catch_0
    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v1

    :cond_1
    :try_start_3
    new-instance v0, Ljava/lang/Exception;

    const-string v1, "no bytes"

    invoke-direct {v0, v1}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw v0

    :catchall_0
    move-exception v0

    goto :goto_1

    :cond_2
    new-instance v0, Ljava/lang/Exception;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    :catchall_1
    move-exception v0

    move-object v3, v2

    :goto_1
    if-eqz v2, :cond_3

    :try_start_4
    invoke-virtual {v2}, Ljava/io/InputStream;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_1

    :catch_1
    :cond_3
    if-eqz v3, :cond_4

    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->disconnect()V

    :cond_4
    throw v0
.end method

.method public static l(Lcom/meridian/shell/MainActivity;Lorg/json/JSONObject;)V
    .locals 7

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    :try_start_0
    const-string v0, "power"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/os/PowerManager;

    if-eqz v0, :cond_0

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1d

    if-lt v1, v2, :cond_0

    invoke-static {v0}, Lcom/meridian/shell/q;->d(Landroid/os/PowerManager;)I

    move-result v1

    goto :goto_0

    :cond_0
    const/4 v1, -0x1

    :goto_0
    const-string v2, "thermalStatus"

    invoke-virtual {p1, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    invoke-static {}, Landroid/os/SystemClock;->uptimeMillis()J

    move-result-wide v1

    if-eqz v0, :cond_2

    sget v3, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v4, 0x1e

    if-lt v3, v4, :cond_2

    iget-wide v3, p0, Lcom/meridian/shell/MainActivity;->C:J

    sub-long v3, v1, v3

    const-wide/16 v5, 0x7d0

    cmp-long v3, v3, v5

    if-lez v3, :cond_2

    invoke-static {v0}, Lcom/meridian/shell/r;->a(Landroid/os/PowerManager;)F

    move-result v0

    iput-wide v1, p0, Lcom/meridian/shell/MainActivity;->C:J

    invoke-static {v0}, Ljava/lang/Float;->isNaN(F)Z

    move-result v1

    if-eqz v1, :cond_1

    const/high16 v0, -0x40800000    # -1.0f

    :cond_1
    iput v0, p0, Lcom/meridian/shell/MainActivity;->D:F

    :cond_2
    const-string v0, "headroom"

    iget p0, p0, Lcom/meridian/shell/MainActivity;->D:F

    float-to-double v1, p0

    invoke-virtual {p1, v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method public static m(Lcom/meridian/shell/MainActivity;)[J
    .locals 16

    const/4 v0, 0x0

    const/4 v1, 0x1

    invoke-virtual/range {p0 .. p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-wide/16 v2, 0x0

    move v4, v0

    move-wide v5, v2

    move-wide v7, v5

    move-wide v9, v7

    :goto_0
    const/16 v11, 0x8

    if-ge v4, v11, :cond_5

    new-instance v11, Ljava/lang/StringBuilder;

    const-string v12, "/sys/block/zram"

    invoke-direct {v11, v12}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v11, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v11}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v11

    new-instance v12, Ljava/lang/StringBuilder;

    invoke-direct {v12}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v12, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v13, "/disksize"

    invoke-virtual {v12, v13}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v12

    invoke-static {v12}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v12

    invoke-static {v12}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v12

    cmp-long v14, v12, v2

    if-gtz v14, :cond_0

    goto :goto_3

    :cond_0
    new-instance v14, Ljava/lang/StringBuilder;

    invoke-direct {v14}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v14, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v11, "/mm_stat"

    invoke-virtual {v14, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v14}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v11

    invoke-static {v11}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    invoke-virtual {v11}, Ljava/lang/String;->length()I

    move-result v14

    if-lez v14, :cond_3

    invoke-virtual {v11}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v11

    const-string v14, "\\s+"

    invoke-virtual {v11, v14}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v11

    array-length v14, v11

    if-lez v14, :cond_1

    aget-object v14, v11, v0

    invoke-static {v14}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v14

    goto :goto_1

    :cond_1
    move-wide v14, v2

    :goto_1
    array-length v2, v11

    if-le v2, v1, :cond_2

    aget-object v2, v11, v1

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v2

    goto :goto_2

    :cond_2
    const-wide/16 v2, 0x0

    goto :goto_2

    :cond_3
    const-wide/16 v2, 0x0

    const-wide/16 v14, 0x0

    :goto_2
    cmp-long v11, v12, v5

    if-lez v11, :cond_4

    move-wide v9, v2

    move-wide v5, v12

    move-wide v7, v14

    :cond_4
    :goto_3
    add-int/2addr v4, v1

    const-wide/16 v2, 0x0

    goto :goto_0

    :cond_5
    const/4 v2, 0x3

    new-array v2, v2, [J

    aput-wide v5, v2, v0

    aput-wide v7, v2, v1

    const/4 v0, 0x2

    aput-wide v9, v2, v0

    return-object v2
.end method

.method public static o(Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    if-eqz p0, :cond_1

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v0

    const/16 v1, 0x5dc0

    if-gt v0, v1, :cond_0

    goto :goto_0

    :cond_0
    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "[earlier output trimmed]\n"

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    add-int/lit16 v1, v1, -0x5da7

    invoke-virtual {p0, v1}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    :cond_1
    :goto_0
    if-nez p0, :cond_2

    const-string p0, ""

    :cond_2
    return-object p0
.end method

.method public static varargs q(Ljava/lang/String;[Ljava/lang/String;)Z
    .locals 3

    const/4 v0, 0x0

    move v1, v0

    :goto_0
    array-length v2, p1

    if-ge v1, v2, :cond_1

    aget-object v2, p1, v1

    invoke-virtual {p0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v2

    if-eqz v2, :cond_0

    const/4 p0, 0x1

    return p0

    :cond_0
    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_1
    return v0
.end method

.method public static s(Ljava/lang/String;)Ljava/lang/String;
    .locals 10

    const-string v0, "."

    const-string v1, ""

    if-eqz p0, :cond_1

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v2

    const/16 v3, 0x8

    if-eq v2, v3, :cond_0

    goto :goto_0

    :cond_0
    const/16 v2, 0x10

    :try_start_0
    invoke-static {p0, v2}, Ljava/lang/Long;->parseLong(Ljava/lang/String;I)J

    move-result-wide v4

    new-instance p0, Ljava/lang/StringBuilder;

    invoke-direct {p0}, Ljava/lang/StringBuilder;-><init>()V

    const-wide/16 v6, 0xff

    and-long v8, v4, v6

    invoke-virtual {p0, v8, v9}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    shr-long v8, v4, v3

    and-long/2addr v8, v6

    invoke-virtual {p0, v8, v9}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    shr-long v2, v4, v2

    and-long/2addr v2, v6

    invoke-virtual {p0, v2, v3}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const/16 v0, 0x18

    shr-long v2, v4, v0

    and-long/2addr v2, v6

    invoke-virtual {p0, v2, v3}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object p0

    :catch_0
    :cond_1
    :goto_0
    return-object v1
.end method

.method public static v(Ljava/lang/String;)Z
    .locals 1

    sget-object v0, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {p0, v0}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object p0

    const-string v0, "gpu"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "mali"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "g3d"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "kgsl"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "sgpu"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "xclipse"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "amdgpu"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p0

    if-eqz p0, :cond_0

    goto :goto_0

    :cond_0
    const/4 p0, 0x0

    goto :goto_1

    :cond_1
    :goto_0
    const/4 p0, 0x1

    :goto_1
    return p0
.end method

.method public static w(Ljava/lang/String;)Ljava/lang/String;
    .locals 4

    const/4 v0, 0x0

    if-nez p0, :cond_0

    return-object v0

    :cond_0
    const-string v1, ","

    invoke-virtual {p0, v1}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    const/4 v1, 0x0

    :goto_0
    array-length v2, p0

    if-ge v1, v2, :cond_3

    aget-object v2, p0, v1

    invoke-virtual {v2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    const-string v3, "rel=\"next\""

    invoke-virtual {v2, v3}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v3

    if-gez v3, :cond_1

    add-int/lit8 v1, v1, 0x1

    goto :goto_0

    :cond_1
    const/16 p0, 0x3c

    invoke-virtual {v2, p0}, Ljava/lang/String;->indexOf(I)I

    move-result p0

    const/16 v1, 0x3e

    invoke-virtual {v2, v1}, Ljava/lang/String;->indexOf(I)I

    move-result v1

    if-ltz p0, :cond_3

    if-gt v1, p0, :cond_2

    goto :goto_1

    :cond_2
    add-int/lit8 p0, p0, 0x1

    invoke-virtual {v2, p0, v1}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Lcom/meridian/shell/MainActivity;->L(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_3

    move-object v0, p0

    :cond_3
    :goto_1
    return-object v0
.end method

.method public static x(Ljava/lang/String;)Ljava/lang/String;
    .locals 2

    const-string v0, ""

    if-nez p0, :cond_0

    return-object v0

    :cond_0
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {p0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "_"

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, " "

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "-"

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_1

    return-object v0

    :cond_1
    const-string v1, "lpddr5x"

    invoke-virtual {p0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_2

    const-string p0, "LPDDR5X"

    return-object p0

    :cond_2
    const-string v1, "lpddr5"

    invoke-virtual {p0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_3

    const-string p0, "LPDDR5"

    return-object p0

    :cond_3
    const-string v1, "lpddr4x"

    invoke-virtual {p0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_4

    const-string p0, "LPDDR4X"

    return-object p0

    :cond_4
    const-string v1, "lpddr4"

    invoke-virtual {p0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_5

    const-string p0, "LPDDR4"

    return-object p0

    :cond_5
    const-string v1, "lpddr3"

    invoke-virtual {p0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p0

    if-eqz p0, :cond_6

    const-string p0, "LPDDR3"

    return-object p0

    :cond_6
    return-object v0
.end method

.method public static y(Ljava/lang/String;Ljava/lang/String;)V
    .locals 1

    sget-object v0, Lcom/meridian/shell/MainActivity;->T:Ljava/lang/ref/WeakReference;

    if-nez v0, :cond_0

    const/4 v0, 0x0

    goto :goto_0

    :cond_0
    sget-object v0, Lcom/meridian/shell/MainActivity;->T:Ljava/lang/ref/WeakReference;

    invoke-virtual {v0}, Ljava/lang/ref/Reference;->get()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/meridian/shell/MainActivity;

    :goto_0
    if-eqz v0, :cond_1

    invoke-virtual {v0, p0, p1}, Lcom/meridian/shell/MainActivity;->N(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_1

    :cond_1
    sput-object p0, Lcom/meridian/shell/MainActivity;->Q:Ljava/lang/String;

    sput-object p1, Lcom/meridian/shell/MainActivity;->R:Ljava/lang/String;

    :goto_1
    return-void
.end method

.method public static z(Ljava/lang/String;)Z
    .locals 3

    const/4 v0, 0x1

    if-nez p0, :cond_0

    return v0

    :cond_0
    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {p0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "."

    const-string v2, ""

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, ","

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "  "

    const-string v2, " "

    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    if-eqz v1, :cond_2

    const-string v1, "samsung"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_2

    const-string v1, "samsung electronics"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_2

    const-string v1, "samsung electronics co ltd"

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_2

    const-string v1, "samsung electronics co ltd."

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_1

    goto :goto_0

    :cond_1
    const/4 v0, 0x0

    :cond_2
    :goto_0
    return v0
.end method


# virtual methods
.method public final M(Z)V
    .locals 2

    :try_start_0
    const-string v0, "meridian_link"

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    const-string v1, "linked"

    invoke-interface {v0, v1, p1}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method public final N(Ljava/lang/String;Ljava/lang/String;)V
    .locals 1

    sput-object p1, Lcom/meridian/shell/MainActivity;->Q:Ljava/lang/String;

    sput-object p2, Lcom/meridian/shell/MainActivity;->R:Ljava/lang/String;

    new-instance p2, Ljava/lang/StringBuilder;

    const-string v0, "window.meridianTermux&&window.meridianTermux("

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, ","

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    sget-object p1, Lcom/meridian/shell/MainActivity;->R:Ljava/lang/String;

    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, ")"

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    new-instance p2, Lcom/meridian/shell/l;

    const/4 v0, 0x4

    invoke-direct {p2, p0, p1, v0}, Lcom/meridian/shell/l;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {p0, p2}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public final P()Z
    .locals 3

    const/4 v0, 0x0

    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    const-string v2, "com.termux"

    invoke-virtual {v1, v2, v0}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    const/4 v0, 0x1

    :catch_0
    return v0
.end method

.method public final U()V
    .locals 2

    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    const-string v1, "com.termux"

    invoke-virtual {v0, v1}, Landroid/content/pm/PackageManager;->getLaunchIntentForPackage(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    if-nez v0, :cond_0

    return-void

    :cond_0
    const/high16 v1, 0x10010000

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    invoke-virtual {p0, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method public final n(Z)Z
    .locals 1

    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->r()Z

    move-result v0

    if-eqz v0, :cond_0

    const/4 p1, 0x1

    return p1

    :cond_0
    new-instance v0, Lcom/meridian/shell/A;

    invoke-direct {v0, p0, p1}, Lcom/meridian/shell/A;-><init>(Lcom/meridian/shell/MainActivity;Z)V

    invoke-virtual {p0, v0}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    const/4 p1, 0x0

    return p1
.end method

.method public final onActivityResult(IILandroid/content/Intent;)V
    .locals 2

    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    const/16 v0, 0x1c86

    if-eq p1, v0, :cond_0

    return-void

    :cond_0
    iget-object p1, p0, Lcom/meridian/shell/MainActivity;->g:Lorg/json/JSONObject;

    const/4 v0, 0x0

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->g:Lorg/json/JSONObject;

    const/4 v1, -0x1

    if-ne p2, v1, :cond_2

    if-eqz p3, :cond_2

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p2

    if-eqz p2, :cond_2

    if-nez p1, :cond_1

    goto :goto_0

    :cond_1
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p2

    new-instance p3, Ljava/lang/Thread;

    new-instance v0, Lcom/meridian/shell/z;

    invoke-direct {v0, p0, p2, p1}, Lcom/meridian/shell/z;-><init>(Lcom/meridian/shell/MainActivity;Landroid/net/Uri;Lorg/json/JSONObject;)V

    invoke-direct {p3, v0}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    invoke-virtual {p3}, Ljava/lang/Thread;->start()V

    return-void

    :cond_2
    :goto_0
    iget-object p1, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz p1, :cond_3

    const-string p2, "window.onBenchSaved&&window.onBenchSaved(\"cancel\")"

    invoke-virtual {p1, p2, v0}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_3
    return-void
.end method

.method public final onBackPressed()V
    .locals 3

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    return-void

    :cond_0
    new-instance v1, Lcom/meridian/shell/v;

    invoke-direct {v1, p0}, Lcom/meridian/shell/v;-><init>(Lcom/meridian/shell/MainActivity;)V

    const-string v2, "(function(){ try { return window.meridianBack ? String(window.meridianBack()) : \'false\'; } catch (e) { return \'false\'; } })()"

    invoke-virtual {v0, v2, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void
.end method

.method public final onCreate(Landroid/os/Bundle;)V
    .locals 4

    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    sget-object p1, Lcom/meridian/shell/g;->a:Landroid/content/Context;

    invoke-virtual {p0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p1

    sput-object p1, Lcom/meridian/shell/g;->a:Landroid/content/Context;

    invoke-static {}, Lcom/meridian/shell/g;->a()V

    new-instance p1, Landroid/webkit/WebView;

    invoke-direct {p1, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    iput-object p1, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    invoke-virtual {p1}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object v0

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    const/4 v2, 0x1

    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    const/4 v2, 0x0

    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    new-instance v0, Lcom/meridian/shell/x;

    invoke-direct {v0, p0}, Lcom/meridian/shell/x;-><init>(Lcom/meridian/shell/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    new-instance v0, Lcom/meridian/shell/y;

    invoke-direct {v0}, Lcom/meridian/shell/y;-><init>()V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    invoke-virtual {p1, v1}, Landroid/view/View;->setFocusable(Z)V

    invoke-virtual {p1, v1}, Landroid/view/View;->setFocusableInTouchMode(Z)V

    new-instance v0, Lcom/meridian/shell/MainActivity$Deck;

    invoke-direct {v0, p0}, Lcom/meridian/shell/MainActivity$Deck;-><init>(Lcom/meridian/shell/MainActivity;)V

    const-string v3, "MeridianPhone"

    invoke-virtual {p1, v0, v3}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    # 2.5.0: MeridianImport, the one-time import from the merged app (source/shared-java/port)
    invoke-static {p1}, Lcom/meridian/port/Port;->attach(Landroid/webkit/WebView;)V

    # 2.5.0: MeridianAsync, the app's own Core client
    invoke-static {p1}, Lcom/meridian/shell/CoreAsync;->attach(Landroid/webkit/WebView;)V

    new-instance v0, Lcom/meridian/shell/i;

    invoke-direct {v0, p0}, Lcom/meridian/shell/i;-><init>(Lcom/meridian/shell/MainActivity;)V

    const-string v3, "MeridianCoreLink"

    invoke-virtual {p1, v0, v3}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    new-instance v0, Lcom/meridian/shell/FamilyPrefs$Link;

    invoke-direct {v0, p0, p1}, Lcom/meridian/shell/FamilyPrefs$Link;-><init>(Landroid/app/Activity;Landroid/webkit/WebView;)V

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->a:Lcom/meridian/shell/FamilyPrefs$Link;

    const-string v3, "MeridianFamily"

    invoke-virtual {p1, v0, v3}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    const-string v0, "file:///android_asset/www/index.html"

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    invoke-virtual {p0, p1}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V

    invoke-virtual {p1}, Landroid/view/View;->requestFocus()Z

    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v3, 0x1e

    if-lt v0, v3, :cond_0

    goto :goto_0

    :cond_0
    invoke-virtual {p1}, Landroid/view/View;->getViewTreeObserver()Landroid/view/ViewTreeObserver;

    move-result-object p1

    new-instance v0, Lcom/meridian/shell/u;

    invoke-direct {v0, p0}, Lcom/meridian/shell/u;-><init>(Lcom/meridian/shell/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/view/ViewTreeObserver;->addOnGlobalLayoutListener(Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;)V

    :goto_0
    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->p()V

    iget-object p1, p0, Lcom/meridian/shell/MainActivity;->z:Lcom/meridian/shell/s;

    if-eqz p1, :cond_1

    goto :goto_1

    :cond_1
    const-string p1, "connectivity"

    invoke-virtual {p0, p1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Landroid/net/ConnectivityManager;

    if-nez p1, :cond_2

    goto :goto_1

    :cond_2
    new-instance v0, Lcom/meridian/shell/s;

    invoke-direct {v0, p0}, Lcom/meridian/shell/s;-><init>(Lcom/meridian/shell/MainActivity;)V

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->z:Lcom/meridian/shell/s;

    :try_start_0
    invoke-virtual {p1, v0}, Landroid/net/ConnectivityManager;->registerDefaultNetworkCallback(Landroid/net/ConnectivityManager$NetworkCallback;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_1

    :catch_0
    const/4 p1, 0x0

    iput-object p1, p0, Lcom/meridian/shell/MainActivity;->z:Lcom/meridian/shell/s;

    :goto_1
    new-instance p1, Lcom/meridian/shell/Y;

    invoke-direct {p1, p0}, Lcom/meridian/shell/Y;-><init>(Lcom/meridian/shell/MainActivity;)V

    iput-object p1, p0, Lcom/meridian/shell/MainActivity;->h:Lcom/meridian/shell/Y;

    new-instance p1, Ljava/lang/ref/WeakReference;

    invoke-direct {p1, p0}, Ljava/lang/ref/WeakReference;-><init>(Ljava/lang/Object;)V

    sput-object p1, Lcom/meridian/shell/MainActivity;->T:Ljava/lang/ref/WeakReference;

    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->P()Z

    move-result p1

    if-eqz p1, :cond_3

    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->u()Z

    move-result p1

    if-eqz p1, :cond_3

    invoke-virtual {p0, v2}, Lcom/meridian/shell/MainActivity;->n(Z)Z

    :cond_3
    invoke-virtual {p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object p1

    if-eqz p1, :cond_5

    const-string v0, "meridian_linked"

    invoke-virtual {p1, v0, v2}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v2

    if-nez v2, :cond_4

    goto :goto_2

    :cond_4
    invoke-virtual {p1, v0}, Landroid/content/Intent;->removeExtra(Ljava/lang/String;)V

    invoke-virtual {p0, v1}, Lcom/meridian/shell/MainActivity;->M(Z)V

    new-instance p1, Lcom/meridian/shell/t;

    const/4 v0, 0x2

    invoke-direct {p1, p0, v0}, Lcom/meridian/shell/t;-><init>(Lcom/meridian/shell/MainActivity;I)V

    invoke-virtual {p0, p1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    :cond_5
    :goto_2
    return-void
.end method

.method public final onDestroy()V
    .locals 2

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->a:Lcom/meridian/shell/FamilyPrefs$Link;

    if-eqz v0, :cond_0

    invoke-virtual {v0}, Lcom/meridian/shell/FamilyPrefs$Link;->close()V

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->z:Lcom/meridian/shell/s;

    if-eqz v0, :cond_2

    :try_start_0
    const-string v0, "connectivity"

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/net/ConnectivityManager;

    if-eqz v0, :cond_1

    iget-object v1, p0, Lcom/meridian/shell/MainActivity;->z:Lcom/meridian/shell/s;

    invoke-virtual {v0, v1}, Landroid/net/ConnectivityManager;->unregisterNetworkCallback(Landroid/net/ConnectivityManager$NetworkCallback;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_1
    const/4 v0, 0x0

    iput-object v0, p0, Lcom/meridian/shell/MainActivity;->z:Lcom/meridian/shell/s;

    :cond_2
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    return-void
.end method

.method public final onNewIntent(Landroid/content/Intent;)V
    .locals 2

    invoke-super {p0, p1}, Landroid/app/Activity;->onNewIntent(Landroid/content/Intent;)V

    invoke-virtual {p0, p1}, Landroid/app/Activity;->setIntent(Landroid/content/Intent;)V

    if-eqz p1, :cond_1

    const/4 v0, 0x0

    const-string v1, "meridian_linked"

    invoke-virtual {p1, v1, v0}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v0

    if-nez v0, :cond_0

    goto :goto_0

    :cond_0
    invoke-virtual {p1, v1}, Landroid/content/Intent;->removeExtra(Ljava/lang/String;)V

    const/4 p1, 0x1

    invoke-virtual {p0, p1}, Lcom/meridian/shell/MainActivity;->M(Z)V

    new-instance p1, Lcom/meridian/shell/t;

    const/4 v0, 0x2

    invoke-direct {p1, p0, v0}, Lcom/meridian/shell/t;-><init>(Lcom/meridian/shell/MainActivity;I)V

    invoke-virtual {p0, p1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    :cond_1
    :goto_0
    return-void
.end method

.method public final onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    .locals 0

    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onRequestPermissionsResult(I[Ljava/lang/String;[I)V

    const/4 p2, 0x7

    if-ne p1, p2, :cond_2

    const/4 p1, 0x0

    iput-boolean p1, p0, Lcom/meridian/shell/MainActivity;->l:Z

    iget-boolean p2, p0, Lcom/meridian/shell/MainActivity;->A:Z

    if-eqz p2, :cond_0

    iput-boolean p1, p0, Lcom/meridian/shell/MainActivity;->A:Z

    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->U()V

    return-void

    :cond_0
    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->r()Z

    move-result p1

    if-eqz p1, :cond_1

    const-string p1, "unknown"

    goto :goto_0

    :cond_1
    const-string p1, "permission"

    :goto_0
    const-string p2, ""

    invoke-virtual {p0, p1, p2}, Lcom/meridian/shell/MainActivity;->N(Ljava/lang/String;Ljava/lang/String;)V

    :cond_2
    return-void
.end method

.method public final onResume()V
    .locals 1

    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    # 2.5.0: the WebView resumes with the app
    invoke-direct {p0}, Lcom/meridian/shell/MainActivity;->mfResume()V

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->a:Lcom/meridian/shell/FamilyPrefs$Link;

    if-eqz v0, :cond_0

    invoke-virtual {v0}, Lcom/meridian/shell/FamilyPrefs$Link;->pull()V

    :cond_0
    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->p()V

    return-void
.end method

.method public final onWindowFocusChanged(Z)V
    .locals 0

    invoke-super {p0, p1}, Landroid/app/Activity;->onWindowFocusChanged(Z)V

    if-eqz p1, :cond_0

    invoke-virtual {p0}, Lcom/meridian/shell/MainActivity;->p()V

    :cond_0
    return-void
.end method

.method public final p()V
    .locals 3

    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const v1, -0x7ffffc00

    invoke-virtual {v0, v1}, Landroid/view/Window;->addFlags(I)V

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/view/Window;->setStatusBarColor(I)V

    invoke-virtual {v0, v1}, Landroid/view/Window;->setNavigationBarColor(I)V

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1d

    if-lt v1, v2, :cond_0

    invoke-static {v0}, Lcom/meridian/shell/q;->f(Landroid/view/Window;)V

    invoke-static {v0}, Lcom/meridian/shell/q;->h(Landroid/view/Window;)V

    :cond_0
    const/16 v2, 0x1c

    if-lt v1, v2, :cond_1

    invoke-virtual {v0}, Landroid/view/Window;->getAttributes()Landroid/view/WindowManager$LayoutParams;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/a;->c(Landroid/view/WindowManager$LayoutParams;)V

    invoke-virtual {v0, v2}, Landroid/view/Window;->setAttributes(Landroid/view/WindowManager$LayoutParams;)V

    :cond_1
    const/16 v2, 0x1e

    if-lt v1, v2, :cond_3

    invoke-static {v0}, Lcom/meridian/shell/r;->f(Landroid/view/Window;)V

    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v2

    const/16 v1, 0x1706

    invoke-virtual {v2, v1}, Landroid/view/View;->setSystemUiVisibility(I)V

    invoke-static {v0}, Lcom/meridian/shell/r;->e(Landroid/view/Window;)Landroid/view/WindowInsetsController;

    move-result-object v0

    if-eqz v0, :cond_2

    invoke-static {}, Lcom/meridian/shell/r;->b()I

    move-result v1

    invoke-static {v0, v1}, Lcom/meridian/shell/r;->h(Landroid/view/WindowInsetsController;I)V

    invoke-static {v0}, Lcom/meridian/shell/r;->g(Landroid/view/WindowInsetsController;)V

    :cond_2
    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :cond_4

    new-instance v1, Lcom/meridian/shell/C;

    invoke-direct {v1, p0}, Lcom/meridian/shell/C;-><init>(Lcom/meridian/shell/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnApplyWindowInsetsListener(Landroid/view/View$OnApplyWindowInsetsListener;)V

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/view/View;->requestApplyInsets()V

    goto :goto_0

    :cond_3
    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v0

    const/16 v1, 0x1706

    invoke-virtual {v0, v1}, Landroid/view/View;->setSystemUiVisibility(I)V

    :cond_4
    :goto_0
    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :cond_5

    new-instance v1, Lcom/meridian/shell/t;

    const/4 v2, 0x3

    invoke-direct {v1, p0, v2}, Lcom/meridian/shell/t;-><init>(Lcom/meridian/shell/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->post(Ljava/lang/Runnable;)Z

    :cond_5
    return-void
.end method

.method public final r()Z
    .locals 1

    const-string v0, "com.termux.permission.RUN_COMMAND"

    invoke-virtual {p0, v0}, Landroid/content/Context;->checkSelfPermission(Ljava/lang/String;)I

    move-result v0

    if-nez v0, :cond_0

    const/4 v0, 0x1

    goto :goto_0

    :cond_0
    const/4 v0, 0x0

    :goto_0
    return v0
.end method

.method public final t(I)[J
    .locals 25

    move-object/from16 v1, p0

    move/from16 v0, p1

    const/4 v2, 0x2

    const/4 v3, 0x0

    const/4 v4, 0x1

    invoke-static {}, Landroid/net/TrafficStats;->getTotalRxBytes()J

    move-result-wide v5

    invoke-static {}, Landroid/net/TrafficStats;->getTotalTxBytes()J

    move-result-wide v7

    const-wide/16 v9, 0x0

    cmp-long v11, v5, v9

    if-ltz v11, :cond_1

    cmp-long v13, v7, v9

    if-ltz v13, :cond_1

    if-nez v11, :cond_0

    if-nez v13, :cond_0

    goto :goto_0

    :cond_0
    new-array v11, v2, [J

    aput-wide v5, v11, v3

    aput-wide v7, v11, v4

    goto :goto_1

    :cond_1
    :goto_0
    const/4 v11, 0x0

    :goto_1
    const-string v5, "/sys/class/net/"

    :try_start_0
    const-string v6, "connectivity"

    invoke-virtual {v1, v6}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Landroid/net/ConnectivityManager;

    if-nez v6, :cond_2

    const/4 v7, 0x0

    goto :goto_2

    :cond_2
    invoke-virtual {v6}, Landroid/net/ConnectivityManager;->getActiveNetwork()Landroid/net/Network;

    move-result-object v7

    :goto_2
    if-eqz v6, :cond_4

    if-nez v7, :cond_3

    goto :goto_3

    :cond_3
    invoke-virtual {v6, v7}, Landroid/net/ConnectivityManager;->getLinkProperties(Landroid/net/Network;)Landroid/net/LinkProperties;

    move-result-object v6

    goto :goto_4

    :cond_4
    :goto_3
    const/4 v6, 0x0

    :goto_4
    if-nez v6, :cond_6

    :catch_0
    :cond_5
    :goto_5
    const/4 v13, 0x0

    goto :goto_6

    :cond_6
    invoke-virtual {v6}, Landroid/net/LinkProperties;->getInterfaceName()Ljava/lang/String;

    move-result-object v6

    if-eqz v6, :cond_5

    invoke-virtual {v6}, Ljava/lang/String;->length()I

    move-result v7

    if-eqz v7, :cond_5

    const/16 v7, 0x2f

    invoke-virtual {v6, v7}, Ljava/lang/String;->indexOf(I)I

    move-result v7

    if-gez v7, :cond_5

    const/16 v7, 0x2e

    invoke-virtual {v6, v7}, Ljava/lang/String;->indexOf(I)I

    move-result v7

    if-ltz v7, :cond_7

    goto :goto_5

    :cond_7
    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v7, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v8, "/statistics/rx_bytes"

    invoke-virtual {v7, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v7

    new-instance v13, Ljava/lang/StringBuilder;

    invoke-direct {v13, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v13, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v5, "/statistics/tx_bytes"

    invoke-virtual {v13, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-static {v5}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v5

    cmp-long v13, v7, v9

    if-gtz v13, :cond_8

    cmp-long v13, v5, v9

    if-gtz v13, :cond_8

    goto :goto_5

    :cond_8
    new-array v13, v2, [J

    aput-wide v7, v13, v3

    aput-wide v5, v13, v4
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :goto_6
    new-instance v5, Ljava/io/File;

    const-string v6, "/sys/class/net"

    invoke-direct {v5, v6}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v5

    const-string v6, "ifb"

    const-string v7, "dummy"

    const-string v8, "lo"

    if-nez v5, :cond_9

    :goto_7
    const/4 v4, 0x0

    goto/16 :goto_b

    :cond_9
    move v14, v3

    move v15, v14

    move-wide/from16 v16, v9

    move-wide/from16 v18, v16

    :goto_8
    array-length v12, v5

    if-ge v14, v12, :cond_d

    aget-object v12, v5, v14

    invoke-virtual {v12}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v12

    invoke-virtual {v12, v8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v20

    if-nez v20, :cond_c

    invoke-virtual {v12, v7}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v20

    if-nez v20, :cond_c

    invoke-virtual {v12, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v12

    if-eqz v12, :cond_a

    goto :goto_9

    :cond_a
    new-instance v12, Ljava/io/File;

    aget-object v3, v5, v14

    const-string v2, "statistics/rx_bytes"

    invoke-direct {v12, v3, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v12}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v2

    new-instance v12, Ljava/io/File;

    aget-object v4, v5, v14

    const-string v9, "statistics/tx_bytes"

    invoke-direct {v12, v4, v9}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v12}, Ljava/io/File;->getPath()Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->I(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v9

    const-wide/16 v21, 0x0

    cmp-long v4, v2, v21

    if-nez v4, :cond_b

    cmp-long v4, v9, v21

    if-nez v4, :cond_b

    goto :goto_9

    :cond_b
    add-long v16, v16, v2

    add-long v18, v18, v9

    const/4 v2, 0x1

    const/4 v15, 0x1

    goto :goto_a

    :cond_c
    :goto_9
    const/4 v2, 0x1

    :goto_a
    add-int/2addr v14, v2

    move v4, v2

    const/4 v2, 0x2

    const/4 v3, 0x0

    const-wide/16 v9, 0x0

    goto :goto_8

    :cond_d
    move v2, v4

    if-nez v15, :cond_e

    goto :goto_7

    :cond_e
    const/4 v3, 0x2

    new-array v4, v3, [J

    const/4 v3, 0x0

    aput-wide v16, v4, v3

    aput-wide v18, v4, v2

    :goto_b
    :try_start_1
    new-instance v2, Ljava/io/BufferedReader;

    new-instance v3, Ljava/io/FileReader;

    const-string v5, "/proc/net/dev"

    invoke-direct {v3, v5}, Ljava/io/FileReader;-><init>(Ljava/lang/String;)V

    invoke-direct {v2, v3}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_4
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    const/4 v3, 0x0

    const-wide/16 v9, 0x0

    const-wide/16 v14, 0x0

    :goto_c
    :try_start_2
    invoke-virtual {v2}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v5

    if-eqz v5, :cond_14

    const/16 v12, 0x3a

    invoke-virtual {v5, v12}, Ljava/lang/String;->indexOf(I)I

    move-result v12
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    if-gez v12, :cond_10

    move/from16 v16, v3

    :cond_f
    :goto_d
    const-wide/16 v21, 0x0

    goto :goto_f

    :cond_10
    move/from16 v16, v3

    const/4 v3, 0x0

    :try_start_3
    invoke-virtual {v5, v3, v12}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v17

    invoke-virtual/range {v17 .. v17}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3, v8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v17

    if-nez v17, :cond_f

    invoke-virtual {v3, v7}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v17

    if-nez v17, :cond_f

    invoke-virtual {v3, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_11

    :goto_e
    goto :goto_d

    :cond_11
    const/4 v3, 0x1

    add-int/2addr v12, v3

    invoke-virtual {v5, v12}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    const-string v5, "\\s+"

    invoke-virtual {v3, v5}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v3

    array-length v5, v3

    const/16 v12, 0x9

    if-ge v5, v12, :cond_12

    goto :goto_e

    :cond_12
    const/4 v5, 0x0

    aget-object v12, v3, v5

    invoke-static {v12}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v17

    const/16 v5, 0x8

    aget-object v3, v3, v5

    invoke-static {v3}, Lcom/meridian/shell/MainActivity;->A(Ljava/lang/String;)J

    move-result-wide v23
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_1
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    const-wide/16 v21, 0x0

    cmp-long v3, v17, v21

    if-nez v3, :cond_13

    cmp-long v3, v23, v21

    if-nez v3, :cond_13

    goto :goto_f

    :cond_13
    add-long v9, v9, v17

    add-long v14, v14, v23

    const/4 v3, 0x1

    goto :goto_c

    :catchall_0
    move-exception v0

    move-object v12, v2

    goto :goto_10

    :catch_1
    move/from16 v3, v16

    goto :goto_11

    :goto_f
    move/from16 v3, v16

    goto :goto_c

    :catch_2
    move/from16 v16, v3

    goto :goto_11

    :cond_14
    move/from16 v16, v3

    :try_start_4
    invoke-virtual {v2}, Ljava/io/BufferedReader;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_3

    :catch_3
    move/from16 v3, v16

    goto :goto_12

    :catchall_1
    move-exception v0

    const/4 v12, 0x0

    goto :goto_10

    :catch_4
    const-wide/16 v21, 0x0

    move-wide/from16 v9, v21

    move-wide v14, v9

    const/4 v2, 0x0

    const/4 v3, 0x0

    goto :goto_11

    :goto_10
    if-eqz v12, :cond_15

    :try_start_5
    invoke-virtual {v12}, Ljava/io/BufferedReader;->close()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_5

    :catch_5
    :cond_15
    throw v0

    :goto_11
    if-eqz v2, :cond_16

    :try_start_6
    invoke-virtual {v2}, Ljava/io/BufferedReader;->close()V
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_6

    :catch_6
    :cond_16
    :goto_12
    if-nez v3, :cond_17

    const/4 v2, 0x0

    const/4 v3, 0x0

    goto :goto_13

    :cond_17
    const/4 v2, 0x2

    new-array v2, v2, [J

    const/4 v3, 0x0

    aput-wide v9, v2, v3

    const/4 v5, 0x1

    aput-wide v14, v2, v5

    :goto_13
    filled-new-array {v11, v13, v4, v2}, [[J

    move-result-object v2

    const/4 v4, 0x4

    if-gez v0, :cond_18

    iget v5, v1, Lcom/meridian/shell/MainActivity;->G:I

    if-ltz v5, :cond_18

    if-ge v5, v4, :cond_18

    aget-object v5, v2, v5

    if-eqz v5, :cond_18

    return-object v5

    :cond_18
    iget v5, v1, Lcom/meridian/shell/MainActivity;->G:I

    :goto_14
    if-ge v3, v4, :cond_1c

    if-ne v3, v0, :cond_19

    :goto_15
    const/4 v7, 0x1

    goto :goto_16

    :cond_19
    aget-object v6, v2, v3

    if-nez v6, :cond_1a

    goto :goto_15

    :goto_16
    add-int/2addr v3, v7

    goto :goto_14

    :cond_1a
    if-eq v5, v3, :cond_1b

    const-wide/16 v4, -0x1

    iput-wide v4, v1, Lcom/meridian/shell/MainActivity;->s:J

    const-wide/16 v4, 0x0

    iput-wide v4, v1, Lcom/meridian/shell/MainActivity;->v:D

    iput-wide v4, v1, Lcom/meridian/shell/MainActivity;->w:D

    :cond_1b
    iput v3, v1, Lcom/meridian/shell/MainActivity;->G:I

    return-object v6

    :cond_1c
    if-ltz v0, :cond_1d

    if-ge v0, v4, :cond_1d

    aget-object v2, v2, v0

    if-eqz v2, :cond_1d

    iput v0, v1, Lcom/meridian/shell/MainActivity;->G:I

    return-object v2

    :cond_1d
    const/4 v0, -0x1

    iput v0, v1, Lcom/meridian/shell/MainActivity;->G:I

    const/4 v2, 0x0

    return-object v2
.end method

.method public final u()Z
    .locals 3

    const/4 v0, 0x0

    :try_start_0
    const-string v1, "meridian_link"

    invoke-virtual {p0, v1, v0}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v1

    const-string v2, "linked"

    invoke-interface {v1, v2, v0}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z

    move-result v0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return v0
.end method


.method public onPause()V
    .locals 0

    invoke-direct {p0}, Lcom/meridian/shell/MainActivity;->mfPause()V

    invoke-super {p0}, Landroid/app/Activity;->onPause()V

    return-void
.end method

# 2.5.0: WebView.onPause() with the activity (not pauseTimers, which is process-wide)
.method private mfPause()V
    .locals 1

    # 3.0.00: a task lease (Lease.held, Core keeps this app working) leaves the page running when you leave the app
    invoke-static {}, Lcom/meridian/port/Lease;->held()Z

    move-result v0

    if-nez v0, :mf_none

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :mf_none

    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V

    :mf_none
    return-void
.end method

# 2.5.0: WebView.onResume() with the activity (not pauseTimers, which is process-wide)
.method private mfResume()V
    .locals 1

    iget-object v0, p0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :mf_none

    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V

    :mf_none
    return-void
.end method