.class public final synthetic Lcom/meridian/shell/e;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;I)V
    .locals 0

    iput p2, p0, Lcom/meridian/shell/e;->a:I

    iput-object p1, p0, Lcom/meridian/shell/e;->b:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 1

    iget v0, p0, Lcom/meridian/shell/e;->a:I

    packed-switch v0, :pswitch_data_0

    iget-object v0, p0, Lcom/meridian/shell/e;->b:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/FamilyRun;

    invoke-static {v0}, Lcom/meridian/shell/FamilyRun;->a(Lcom/meridian/shell/FamilyRun;)V

    return-void

    :pswitch_0
    iget-object v0, p0, Lcom/meridian/shell/e;->b:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/FamilyPrefs$Link;

    invoke-static {v0}, Lcom/meridian/shell/FamilyPrefs$Link;->a(Lcom/meridian/shell/FamilyPrefs$Link;)V

    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_0
    .end packed-switch
.end method
